import { z } from "zod";
import { uuid } from "./common.schema.js";

export const adminListSchema = z.object({
  cursor: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["open", "reviewed", "dismissed"]).optional(),
  search: z.string().trim().max(80).optional(),
});

export const moderationTargetSchema = z.object({ id: uuid });

export const reviewReportSchema = z.object({
  decision: z.enum(["dismiss", "warn", "suspend"]),
  reason: z.string().trim().min(10).max(1000),
});

export const restoreUserSchema = z.object({ reason: z.string().trim().min(10).max(1000) });

export const suspendUserSchema = z.object({ reason: z.string().trim().min(10).max(1000) });

export const moderationHistoryListSchema = z.object({
  cursor: z.string().datetime({ offset: true }).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  targetId: uuid.optional(),
});
