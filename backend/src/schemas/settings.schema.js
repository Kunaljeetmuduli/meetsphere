import { z } from "zod";

export const notificationPreferencesSchema = z.object({
  connectionRequests: z.boolean(),
  connectionUpdates: z.boolean(),
  practiceSessions: z.boolean(),
  calls: z.boolean(),
});

