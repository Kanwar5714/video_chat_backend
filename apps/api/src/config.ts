export type RTCIceServer = {
  urls: string | string[];
  username?: string;
  credential?: string;
};

function parseIceServers(): RTCIceServer[] {
  const raw = process.env.ICE_SERVERS ?? '[{"urls":"stun:stun.l.google.com:19302"}]';
  try {
    const parsed = JSON.parse(raw) as RTCIceServer[];
    if (!Array.isArray(parsed)) throw new Error("ICE_SERVERS must be a JSON array");
    return parsed;
  } catch (err) {
    console.warn(`Invalid ICE_SERVERS JSON, using Google STUN: ${(err as Error).message}`);
    return [{ urls: "stun:stun.l.google.com:19302" }];
  }
}

export const config = {
  port: Number(process.env.API_PORT ?? 4000),
  webOrigin: process.env.WEB_ORIGIN ?? "http://localhost:5173",
  nodeEnv: process.env.NODE_ENV ?? "development",
  supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "",
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  iceServers: parseIceServers(),
};

export function assertSupabaseConfig() {
  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    console.warn(
      "WARNING: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set. Auth and matchmaking will fail until configured. See docs/SETUP.md",
    );
  }
}
