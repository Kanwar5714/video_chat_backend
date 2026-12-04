import type { Server, Socket } from "socket.io";
import { SOCKET_EVENTS } from "@campus-connect/shared";
import { getUserFromAccessToken } from "../lib/supabase.js";
import { getProfileById, getPublicProfile } from "../services/profiles.js";
import { matchmaking } from "../services/matchmaking.js";

type SocketData = {
  userId: string;
  collegeId: string;
};

async function authenticateSocket(socket: Socket): Promise<SocketData | null> {
  const token =
    (socket.handshake.auth?.token as string | undefined) ||
    (socket.handshake.headers.authorization?.startsWith("Bearer ")
      ? socket.handshake.headers.authorization.slice(7)
      : undefined);

  if (!token) return null;
  const user = await getUserFromAccessToken(token);
  if (!user) return null;

  const profile = await getProfileById(user.id);
  if (!profile) return null;

  return { userId: user.id, collegeId: profile.college_id };
}

export function registerSocketHandlers(io: Server) {
  io.use(async (socket, next) => {
    try {
      const data = await authenticateSocket(socket);
      if (!data) {
        return next(new Error("unauthorized"));
      }
      socket.data = data;
      matchmaking.setSocket(data.userId, socket.id);
      next();
    } catch (err) {
      next(err as Error);
    }
  });

  io.on("connection", (socket) => {
    const { userId, collegeId } = socket.data as SocketData;

    socket.emit(SOCKET_EVENTS.QUEUE_STATUS, {
      status: "left",
      message: "connected",
    });

    socket.on(SOCKET_EVENTS.JOIN_QUEUE, async () => {
      try {
        if (matchmaking.isInCall(userId)) {
          socket.emit(SOCKET_EVENTS.ERROR, {
            code: "already_in_call",
            message: "Leave your current call before joining the queue.",
          });
          return;
        }

        const result = await matchmaking.enqueueAsync({
          userId,
          collegeId,
          sid: socket.id,
        });

        if ("error" in result) {
          socket.emit(SOCKET_EVENTS.ERROR, {
            code: result.error,
            message: "Unable to join queue.",
          });
          return;
        }

        if ("waiting" in result) {
          socket.emit(SOCKET_EVENTS.QUEUE_STATUS, {
            status: "waiting",
            message: "Looking for another student…",
          });
          return;
        }

        await emitMatch(io, result.matched);
      } catch (err) {
        console.error("join_queue failed", err);
        socket.emit(SOCKET_EVENTS.ERROR, {
          code: "join_failed",
          message: "Matchmaking failed. Try again.",
        });
      }
    });

    socket.on(SOCKET_EVENTS.LEAVE_QUEUE, () => {
      matchmaking.leaveQueue(userId);
      socket.emit(SOCKET_EVENTS.QUEUE_STATUS, {
        status: "left",
        message: "Left the queue.",
      });
    });

    socket.on(SOCKET_EVENTS.OFFER, (payload: { roomId?: string; sdp?: unknown }) => {
      relaySignaling(socket, SOCKET_EVENTS.OFFER, payload);
    });

    socket.on(SOCKET_EVENTS.ANSWER, (payload: { roomId?: string; sdp?: unknown }) => {
      relaySignaling(socket, SOCKET_EVENTS.ANSWER, payload);
    });

    socket.on(
      SOCKET_EVENTS.ICE_CANDIDATE,
      (payload: { roomId?: string; candidate?: unknown }) => {
        relaySignaling(socket, SOCKET_EVENTS.ICE_CANDIDATE, payload);
      },
    );

    socket.on(SOCKET_EVENTS.END_CALL, () => {
      const ended = matchmaking.endRoomForUser(userId, "end_call");
      if (ended.partnerSid) {
        io.to(ended.partnerSid).emit(SOCKET_EVENTS.PARTNER_LEFT, {
          reason: "end_call",
        });
      }
      if (ended.roomId) {
        socket.leave(ended.roomId);
        if (ended.partnerSid) {
          const partnerSocket = io.sockets.sockets.get(ended.partnerSid);
          partnerSocket?.leave(ended.roomId);
        }
      }
    });

    socket.on(SOCKET_EVENTS.NEXT, async () => {
      try {
        const ended = matchmaking.endRoomForUser(userId, "next");
        if (ended.partnerSid) {
          io.to(ended.partnerSid).emit(SOCKET_EVENTS.PARTNER_LEFT, {
            reason: "next",
          });
        }
        if (ended.roomId) {
          socket.leave(ended.roomId);
          if (ended.partnerSid) {
            io.sockets.sockets.get(ended.partnerSid)?.leave(ended.roomId);
          }
        }

        const result = await matchmaking.enqueueAsync({
          userId,
          collegeId,
          sid: socket.id,
        });

        if ("waiting" in result) {
          socket.emit(SOCKET_EVENTS.QUEUE_STATUS, {
            status: "requeued",
            message: "Looking for the next student…",
          });
          return;
        }

        if ("matched" in result) {
          await emitMatch(io, result.matched);
          return;
        }

        socket.emit(SOCKET_EVENTS.ERROR, {
          code: result.error,
          message: "Could not requeue.",
        });
      } catch (err) {
        console.error("next failed", err);
        socket.emit(SOCKET_EVENTS.ERROR, {
          code: "next_failed",
          message: "Could not find the next student.",
        });
      }
    });

    socket.on("disconnect", () => {
      matchmaking.leaveQueue(userId);
      const ended = matchmaking.endRoomForUser(userId, "disconnect");
      if (ended.partnerSid) {
        io.to(ended.partnerSid).emit(SOCKET_EVENTS.PARTNER_LEFT, {
          reason: "disconnect",
        });
      }
      matchmaking.clearSocket(socket.id);
    });
  });
}

function relaySignaling(
  socket: Socket,
  event: string,
  payload: { roomId?: string; sdp?: unknown; candidate?: unknown },
) {
  const { userId } = socket.data as SocketData;
  if (!payload?.roomId) return;

  const room = matchmaking.getRoom(payload.roomId);
  if (!room || !room.userIds.includes(userId)) {
    socket.emit(SOCKET_EVENTS.ERROR, {
      code: "invalid_room",
      message: "Invalid call session.",
    });
    return;
  }

  socket.to(payload.roomId).emit(event, payload);
}

async function emitMatch(
  io: Server,
  matched: {
    room: { roomId: string; sids: [string, string]; userIds: [string, string] };
    peerFor: Record<string, Awaited<ReturnType<typeof getPublicProfile>> & object>;
  },
) {
  const { room, peerFor } = matched;

  for (let i = 0; i < room.sids.length; i++) {
    const sid = room.sids[i];
    const uid = room.userIds[i];
    const sock = io.sockets.sockets.get(sid);
    if (!sock) continue;
    await sock.join(room.roomId);
    sock.emit(SOCKET_EVENTS.MATCHED, {
      roomId: room.roomId,
      peer: peerFor[uid],
    });
  }
}
