import { z } from "zod";

export const CCET_EMAIL_DOMAIN = "ccet.ac.in";

export const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Electronics & Communication Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Applied Sciences",
  "Other",
] as const;

export const ACADEMIC_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Alumni",
] as const;

export function isCollegeEmail(email: string, domain = CCET_EMAIL_DOMAIN): boolean {
  return email.trim().toLowerCase().endsWith(`@${domain}`);
}

export const publicProfileSchema = z.object({
  id: z.string().uuid(),
  displayName: z.string(),
  department: z.string().nullable(),
  academicYear: z.string().nullable(),
  bio: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  interests: z.array(z.string()).default([]),
  collegeId: z.string().uuid(),
});

export type PublicProfile = z.infer<typeof publicProfileSchema>;

export const profileUpdateSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  department: z.enum(DEPARTMENTS).optional(),
  academicYear: z.enum(ACADEMIC_YEARS).optional(),
  bio: z.string().max(500).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  isDiscoverable: z.boolean().optional(),
  interestIds: z.array(z.string().uuid()).max(20).optional(),
});

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export const registerMetaSchema = z.object({
  displayName: z.string().min(1).max(80),
  department: z.enum(DEPARTMENTS),
  academicYear: z.enum(ACADEMIC_YEARS),
  bio: z.string().max(500).optional(),
  interestIds: z.array(z.string().uuid()).max(20).optional(),
});

export type RegisterMeta = z.infer<typeof registerMetaSchema>;

/** Socket.IO client → server payloads */
export const joinQueuePayloadSchema = z.object({
  mode: z.enum(["random"]).default("random"),
});

export type JoinQueuePayload = z.infer<typeof joinQueuePayloadSchema>;

export const signalingPayloadSchema = z.object({
  roomId: z.string().uuid(),
  sdp: z.unknown().optional(),
  candidate: z.unknown().optional(),
});

export type SignalingPayload = z.infer<typeof signalingPayloadSchema>;

export type MatchedPayload = {
  roomId: string;
  peer: PublicProfile;
};

export type QueueStatusPayload = {
  status: "waiting" | "left" | "requeued";
  message?: string;
};

export type SocketErrorPayload = {
  code: string;
  message: string;
};

export const SOCKET_EVENTS = {
  JOIN_QUEUE: "join_queue",
  LEAVE_QUEUE: "leave_queue",
  MATCHED: "matched",
  OFFER: "offer",
  ANSWER: "answer",
  ICE_CANDIDATE: "ice-candidate",
  NEXT: "next",
  END_CALL: "end_call",
  PARTNER_LEFT: "partner_left",
  QUEUE_STATUS: "queue_status",
  ERROR: "error",
} as const;
