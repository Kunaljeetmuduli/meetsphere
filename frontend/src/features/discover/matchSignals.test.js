import { describe, expect, it } from "vitest";

import { deriveMatchSignals } from "./matchSignals";

const viewer = {
  nativeLanguage: "english",
  learningLanguage: "spanish",
  proficiencyLevel: "intermediate",
  timezone: "Asia/Kolkata",
  learningGoals: ["Conversation confidence", "Travel"],
  practicePreferences: { conversationStyle: "mixed" },
};

describe("deriveMatchSignals", () => {
  it("explains a reciprocal language exchange without a numeric score", () => {
    const signals = deriveMatchSignals(viewer, {
      nativeLanguage: "Spanish",
      learningLanguage: "English",
      proficiencyLevel: "advanced",
      timezone: "Europe/Madrid",
    });

    expect(signals[0]).toMatchObject({ id: "language-swap", label: "Two-way language swap", tone: "lime" });
    expect(signals.every((signal) => !signal.label.includes("%"))).toBe(true);
  });

  it("uses real timezone, goal, and proficiency overlap", () => {
    const signals = deriveMatchSignals(viewer, {
      nativeLanguage: "French",
      learningLanguage: "German",
      proficiencyLevel: "intermediate",
      timezone: "asia/kolkata",
      learningGoals: ["Travel", "Vocabulary"],
    });

    expect(signals.map((signal) => signal.id)).toEqual(["timezone", "goal", "level"]);
  });

  it("returns no invented signal when profiles have no overlap", () => {
    expect(deriveMatchSignals(viewer, { nativeLanguage: "Japanese" })).toEqual([]);
  });
});
