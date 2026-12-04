import { Router } from "express";
import { isCollegeEmail, profileUpdateSchema } from "@campus-connect/shared";
import { config } from "../config.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import {
  getProfileById,
  listInterests,
  toClientProfile,
  updateProfile,
} from "../services/profiles.js";

export const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "campus-connect-api",
    socket: "socket.io",
  });
});

router.get("/config/ice", (_req, res) => {
  res.json({ iceServers: config.iceServers });
});

router.get("/interests", requireAuth, async (_req, res) => {
  try {
    const interests = await listInterests();
    res.json({ interests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load interests" });
  }
});

router.get("/me/profile", requireAuth, async (req, res) => {
  try {
    const { user } = req as AuthedRequest;
    const profile = await getProfileById(user.id);
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    if (!isCollegeEmail(profile.email)) {
      return res.status(403).json({ error: "College email required" });
    }
    return res.json({ profile: toClientProfile(profile) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to load profile" });
  }
});

router.patch("/me/profile", requireAuth, async (req, res) => {
  try {
    const { user } = req as AuthedRequest;
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid profile update", details: parsed.error.flatten() });
    }

    const profile = await updateProfile(user.id, parsed.data);
    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }
    return res.json({ profile: toClientProfile(profile) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update profile" });
  }
});
