import type { PublicProfile, ProfileUpdate } from "@campus-connect/shared";
import { supabaseAdmin } from "../lib/supabase.js";

type ProfileRow = {
  id: string;
  college_id: string;
  email: string;
  display_name: string;
  department: string | null;
  academic_year: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_discoverable: boolean;
  role: "student" | "admin";
};

export async function getProfileById(userId: string) {
  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!profile) return null;

  const interests = await getInterestLabelsForProfile(userId);
  return { ...(profile as ProfileRow), interests };
}

export async function getPublicProfile(userId: string): Promise<PublicProfile | null> {
  const profile = await getProfileById(userId);
  if (!profile) return null;
  return {
    id: profile.id,
    displayName: profile.display_name,
    department: profile.department,
    academicYear: profile.academic_year,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    interests: profile.interests,
    collegeId: profile.college_id,
  };
}

async function getInterestLabelsForProfile(userId: string): Promise<string[]> {
  const { data, error } = await supabaseAdmin
    .from("profile_interests")
    .select("interest_id, interests(label)")
    .eq("profile_id", userId);

  if (error) throw error;

  return (data ?? [])
    .map((row) => {
      const interest = row.interests as { label?: string } | { label?: string }[] | null;
      if (Array.isArray(interest)) return interest[0]?.label;
      return interest?.label;
    })
    .filter((label): label is string => Boolean(label));
}

export async function updateProfile(userId: string, update: ProfileUpdate) {
  const patch: Record<string, unknown> = {};
  if (update.displayName !== undefined) patch.display_name = update.displayName;
  if (update.department !== undefined) patch.department = update.department;
  if (update.academicYear !== undefined) patch.academic_year = update.academicYear;
  if (update.bio !== undefined) patch.bio = update.bio;
  if (update.avatarUrl !== undefined) patch.avatar_url = update.avatarUrl;
  if (update.isDiscoverable !== undefined) patch.is_discoverable = update.isDiscoverable;

  if (Object.keys(patch).length > 0) {
    const { error } = await supabaseAdmin.from("profiles").update(patch).eq("id", userId);
    if (error) throw error;
  }

  if (update.interestIds !== undefined) {
    const { error: delError } = await supabaseAdmin
      .from("profile_interests")
      .delete()
      .eq("profile_id", userId);
    if (delError) throw delError;

    if (update.interestIds.length > 0) {
      const rows = update.interestIds.map((interestId) => ({
        profile_id: userId,
        interest_id: interestId,
      }));
      const { error: insError } = await supabaseAdmin.from("profile_interests").insert(rows);
      if (insError) throw insError;
    }
  }

  return getProfileById(userId);
}

export async function listInterests() {
  const { data, error } = await supabaseAdmin
    .from("interests")
    .select("id, slug, label, category")
    .order("label");
  if (error) throw error;
  return data ?? [];
}

export async function areBlocked(userA: string, userB: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("blocks")
    .select("blocker_id")
    .or(
      `and(blocker_id.eq.${userA},blocked_id.eq.${userB}),and(blocker_id.eq.${userB},blocked_id.eq.${userA})`,
    )
    .limit(1);

  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

export async function recordCallSession(input: {
  roomId: string;
  collegeId: string;
  userA: string;
  userB: string;
}) {
  const { error } = await supabaseAdmin.from("call_sessions").insert({
    room_id: input.roomId,
    college_id: input.collegeId,
    user_a: input.userA,
    user_b: input.userB,
  });
  if (error) {
    console.warn("Failed to record call session", error.message);
  }
}

export async function endCallSession(roomId: string, reason: string) {
  const { error } = await supabaseAdmin
    .from("call_sessions")
    .update({ ended_at: new Date().toISOString(), end_reason: reason })
    .eq("room_id", roomId)
    .is("ended_at", null);
  if (error) {
    console.warn("Failed to end call session", error.message);
  }
}

export function toClientProfile(profile: NonNullable<Awaited<ReturnType<typeof getProfileById>>>) {
  return {
    id: profile.id,
    email: profile.email,
    collegeId: profile.college_id,
    displayName: profile.display_name,
    department: profile.department,
    academicYear: profile.academic_year,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    isDiscoverable: profile.is_discoverable,
    role: profile.role,
    interests: profile.interests,
  };
}
