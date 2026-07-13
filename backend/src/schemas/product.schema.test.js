import { describe, expect, it } from "vitest";

import { reviewReportSchema } from "./admin.schema.js";
import { createPracticeSessionSchema, practiceSessionNotesSchema } from "./practiceSession.schema.js";

describe("moderation and practice validation", () => {
  it("requires an auditable moderation reason", () => {
    expect(reviewReportSchema.safeParse({ decision: "suspend", reason: "too short" }).success).toBe(false);
    expect(reviewReportSchema.safeParse({ decision: "suspend", reason: "Repeated harassment in messages" }).success).toBe(true);
  });

  it("accepts only supported guided-session durations", () => {
    const session = { partnerId: "129f3dcf-6dcb-4f28-9232-d06c49e4175f", language: "English", topic: "Travel plans", durationMinutes: 25 };
    expect(createPracticeSessionSchema.safeParse(session).success).toBe(true);
    expect(createPracticeSessionSchema.safeParse({ ...session, durationMinutes: 30 }).success).toBe(false);
  });

  it("bounds private note ratings", () => {
    expect(practiceSessionNotesSchema.safeParse({ vocabulary: "bonjour", reflection: "Useful", rating: 5 }).success).toBe(true);
    expect(practiceSessionNotesSchema.safeParse({ vocabulary: "", reflection: "", rating: 6 }).success).toBe(false);
  });
});
