import { io, type Socket } from "socket.io-client";
import { getApiUrl } from "./api";
import { supabase } from "./supabase";

let socket: Socket | null = null;

export async function getSocket(): Promise<Socket> {
  if (socket?.connected) return socket;

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated");

  if (socket) {
    socket.auth = { token };
    socket.connect();
    return socket;
  }

  socket = io(getApiUrl(), {
    autoConnect: true,
    auth: { token },
    transports: ["websocket", "polling"],
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
