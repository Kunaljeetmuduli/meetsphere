import { describe, expect, it } from "vitest";

import { profileEditSchema } from "./schema";

const validProfile = {
  fullName: "Kunaljeet Muduli",
  username: "kunaljeet",
  bio: "I want to practice useful everyday conversations.",
  location: "Bhubaneswar, India",
  nativeLanguage: "hindi",
  learningLanguage: "english",
  proficiencyLevel: "intermediate",
  timezone: "Asia/Kolkata",
  learningGoals: ["Conversation confidence"],
  practicePreferences: { preferredSessionMinutes: "25", conversationStyle: "mixed" },
  profilePic: "",
};

describe("profile editing validation", () => {
  it("accepts complete profile and practice preferences", () => {
    expect(profileEditSchema.safeParse(validProfile).success).toBe(true);
  });

  it("rejects unsupported session preferences", () => {
    expect(profileEditSchema.safeParse({
      ...validProfile,
      practicePreferences: { preferredSessionMinutes: "30", conversationStyle: "mixed" },
    }).success).toBe(false);
  });
});
