import { randomUUID } from "node:crypto";
import type { PublicProfile } from "@campus-connect/shared";
import {
  areBlocked,
  endCallSession,
  getPublicProfile,
  recordCallSession,
} from "./profiles.js";

export type QueuedUser = {
  userId: string;
  collegeId: string;
  sid: string;
};

export type Room = {
  roomId: string;
  collegeId: string;
  userIds: [string, string];
  sids: [string, string];
};

type MatchResult = {
  room: Room;
  peerFor: Record<string, PublicProfile>;
};

/**
 * In-memory college-scoped matchmaking.
 * Single API process only — needs Redis for multi-instance scale-out.
 */
export class MatchmakingService {
  private queueByCollege = new Map<string, QueuedUser[]>();
  private sidToUser = new Map<string, string>();
  private userToSid = new Map<string, string>();
  private userRoom = new Map<string, string>();
  private rooms = new Map<string, Room>();

  setSocket(userId: string, sid: string) {
    const prevSid = this.userToSid.get(userId);
    if (prevSid && prevSid !== sid) {
      this.sidToUser.delete(prevSid);
      this.removeFromQueueByUserId(userId);
    }
    this.sidToUser.set(sid, userId);
    this.userToSid.set(userId, sid);
  }

  clearSocket(sid: string) {
    const userId = this.sidToUser.get(sid);
    this.sidToUser.delete(sid);
    if (userId && this.userToSid.get(userId) === sid) {
      this.userToSid.delete(userId);
    }
    return userId;
  }

  getUserId(sid: string) {
    return this.sidToUser.get(sid);
  }

  getSid(userId: string) {
    return this.userToSid.get(userId);
  }

  isInCall(userId: string) {
    return this.userRoom.has(userId);
  }

  isQueued(userId: string) {
    for (const queue of this.queueByCollege.values()) {
      if (queue.some((u) => u.userId === userId)) return true;
    }
    return false;
  }

  getRoom(roomId: string) {
    return this.rooms.get(roomId);
  }

  getRoomForUser(userId: string) {
    const roomId = this.userRoom.get(userId);
    return roomId ? this.rooms.get(roomId) : undefined;
  }

  removeFromQueueByUserId(userId: string) {
    for (const [collegeId, queue] of this.queueByCollege.entries()) {
      const next = queue.filter((u) => u.userId !== userId);
      if (next.length !== queue.length) {
        this.queueByCollege.set(collegeId, next);
      }
    }
  }

  async enqueueAsync(
    user: QueuedUser,
  ): Promise<{ waiting: true } | { matched: MatchResult } | { error: string }> {
    if (this.isInCall(user.userId)) {
      return { error: "already_in_call" };
    }
    this.removeFromQueueByUserId(user.userId);
    const queue = this.queueByCollege.get(user.collegeId) ?? [];

    const remaining: QueuedUser[] = [];
    let partner: QueuedUser | undefined;

    for (const candidate of queue) {
      if (candidate.userId === user.userId) continue;
      if (await areBlocked(user.userId, candidate.userId)) {
        remaining.push(candidate);
        continue;
      }
      if (!partner) {
        partner = candidate;
      } else {
        remaining.push(candidate);
      }
    }

    if (!partner) {
      remaining.push(user);
      this.queueByCollege.set(user.collegeId, remaining);
      return { waiting: true };
    }

    this.queueByCollege.set(user.collegeId, remaining);
    const matched = await this.createRoom(user, partner);
    if (!matched) return { error: "match_failed" };
    return { matched };
  }

  private async createRoom(a: QueuedUser, b: QueuedUser): Promise<MatchResult | null> {
    const peerA = await getPublicProfile(a.userId);
    const peerB = await getPublicProfile(b.userId);
    if (!peerA || !peerB) return null;

    const roomId = randomUUID();
    const room: Room = {
      roomId,
      collegeId: a.collegeId,
      userIds: [a.userId, b.userId],
      sids: [a.sid, b.sid],
    };

    this.rooms.set(roomId, room);
    this.userRoom.set(a.userId, roomId);
    this.userRoom.set(b.userId, roomId);

    void recordCallSession({
      roomId,
      collegeId: a.collegeId,
      userA: a.userId,
      userB: b.userId,
    });

    return {
      room,
      peerFor: {
        [a.userId]: peerB,
        [b.userId]: peerA,
      },
    };
  }

  leaveQueue(userId: string) {
    this.removeFromQueueByUserId(userId);
  }

  endRoom(
    roomId: string,
    reason: string,
  ): { partnerSid?: string; partnerUserId?: string; endedUserIds: string[] } {
    const room = this.rooms.get(roomId);
    if (!room) return { endedUserIds: [] };

    this.rooms.delete(roomId);
    for (const userId of room.userIds) {
      this.userRoom.delete(userId);
    }
    void endCallSession(roomId, reason);

    return {
      endedUserIds: [...room.userIds],
      partnerSid: undefined,
      partnerUserId: undefined,
    };
  }

  endRoomForUser(
    userId: string,
    reason: string,
  ): { roomId?: string; partnerSid?: string; partnerUserId?: string } {
    const room = this.getRoomForUser(userId);
    if (!room) return {};

    const partnerUserId = room.userIds.find((id) => id !== userId);
    const partnerSid = partnerUserId ? this.getSid(partnerUserId) : undefined;

    this.rooms.delete(room.roomId);
    for (const id of room.userIds) {
      this.userRoom.delete(id);
    }
    void endCallSession(room.roomId, reason);

    return { roomId: room.roomId, partnerSid, partnerUserId };
  }
}

export const matchmaking = new MatchmakingService();
