import { supabase } from "./supabase";

const API_URL = (import.meta.env.VITE_API_URL as string) || "http://localhost:4000";

async function authHeaders(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export type ClientProfile = {
  id: string;
  email: string;
  collegeId: string;
  displayName: string;
  department: string | null;
  academicYear: string | null;
  bio: string | null;
  avatarUrl: string | null;
  isDiscoverable: boolean;
  role: string;
  interests: string[];
};

export type Interest = {
  id: string;
  slug: string;
  label: string;
  category: string | null;
};

export async function fetchMyProfile(): Promise<ClientProfile> {
  const res = await fetch(`${API_URL}/me/profile`, { headers: await authHeaders() });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to load profile");
  const body = (await res.json()) as { profile: ClientProfile };
  return body.profile;
}

export async function updateMyProfile(patch: Record<string, unknown>): Promise<ClientProfile> {
  const res = await fetch(`${API_URL}/me/profile`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to update profile");
  const body = (await res.json()) as { profile: ClientProfile };
  return body.profile;
}

export async function fetchInterests(): Promise<Interest[]> {
  const res = await fetch(`${API_URL}/interests`, { headers: await authHeaders() });
  if (!res.ok) throw new Error("Failed to load interests");
  const body = (await res.json()) as { interests: Interest[] };
  return body.interests;
}

export async function fetchIceServers(): Promise<RTCIceServer[]> {
  try {
    const res = await fetch(`${API_URL}/config/ice`);
    if (!res.ok) throw new Error("ice fetch failed");
    const body = (await res.json()) as { iceServers: RTCIceServer[] };
    return body.iceServers;
  } catch {
    const raw = import.meta.env.VITE_ICE_SERVERS as string | undefined;
    if (raw) {
      try {
        return JSON.parse(raw) as RTCIceServer[];
      } catch {
        /* fall through */
      }
    }
    return [{ urls: "stun:stun.l.google.com:19302" }];
  }
}

export function getApiUrl() {
  return API_URL;
}
