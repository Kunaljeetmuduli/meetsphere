import { z } from "zod";
import { uuid } from "./common.schema.js";

export const createPracticeSessionSchema = z.object({
  partnerId: uuid,
  language: z.string().trim().min(2).max(60),
  topic: z.string().trim().min(3).max(120),
  prompt: z.string().trim().max(500).optional().default(""),
  durationMinutes: z.number().int().refine((value) => [15, 25, 45].includes(value)),
});

export const practiceSessionListSchema = z.object({
  cursor: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["planned", "active", "completed", "cancelled"]).optional(),
});

export const practiceSessionIdSchema = z.object({ id: uuid });

export const practiceSessionNotesSchema = z.object({
  vocabulary: z.string().trim().max(4000).default(""),
  reflection: z.string().trim().max(2000).default(""),
  rating: z.number().int().min(1).max(5).nullable().optional(),
});

