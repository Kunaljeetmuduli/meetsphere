import { z } from "zod";

import { uuid } from "./common.schema.js";

export const discoverQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  nativeLanguage: z.string().trim().max(60).optional(),
  learningLanguage: z.string().trim().max(60).optional(),
  proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "native"]).optional(),
  timezone: z.string().trim().max(64).optional(),
  location: z.string().trim().max(120).optional(),
  cursor: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const sendFriendRequestSchema = z.object({
  recipientId: uuid,
});

export const friendRequestDecisionSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});

export const createReportSchema = z.object({
  reportedId: uuid,
  reason: z.string().trim().min(3).max(80),
  details: z.string().trim().max(1000).optional(),
});

export const blockUserSchema = z.object({
  blockedId: uuid,
});

export const notificationListSchema = z.object({
  cursor: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const connectionListSchema = notificationListSchema;
