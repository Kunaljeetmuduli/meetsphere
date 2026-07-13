import { describe, expect, it } from "vitest";
import { onboardingFormSchema } from "./schema";

const validProfile = {
  fullName: "Asha Verma",
  username: "asha_verma",
  location: "Delhi, India",
  profilePic: "",
  nativeLanguage: "hindi",
  learningLanguage: "english",
  proficiencyLevel: "intermediate",
  timezone: "Asia/Kolkata",
  bio: "I want to improve confidence in everyday conversation.",
  learningGoals: ["Conversation confidence"],
  preferredSessionMinutes: "25",
  conversationStyle: "mixed",
};

describe("onboarding schema", () => {
  it("accepts a complete production profile", () => {
    expect(onboardingFormSchema.safeParse(validProfile).success).toBe(true);
  });

  it("rejects invalid usernames and empty goals", () => {
    const result = onboardingFormSchema.safeParse({ ...validProfile, username: "bad username", learningGoals: [] });
    expect(result.success).toBe(false);
  });
});

