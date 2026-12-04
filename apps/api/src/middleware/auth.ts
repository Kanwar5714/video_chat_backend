import type { Request, Response, NextFunction } from "express";
import type { User } from "@supabase/supabase-js";
import { getUserFromAccessToken } from "../lib/supabase.js";

export type AuthedRequest = Request & { user: User; accessToken: string };

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Authorization bearer token" });
  }

  const token = header.slice("Bearer ".length).trim();
  const user = await getUserFromAccessToken(token);
  if (!user) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  (req as AuthedRequest).user = user;
  (req as AuthedRequest).accessToken = token;
  return next();
}
