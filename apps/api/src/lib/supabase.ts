import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { config } from "../config.js";

const url = config.supabaseUrl || "https://placeholder.supabase.co";
const key = config.supabaseServiceRoleKey || "placeholder-service-role-key";

export const supabaseAdmin: SupabaseClient = createClient(url, key, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function getUserFromAccessToken(token: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}
