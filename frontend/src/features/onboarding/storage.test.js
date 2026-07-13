import { describe, expect, it } from "vitest";

import {
  clearOnboardingDraft,
  LEGACY_ONBOARDING_STEP_KEY,
  ONBOARDING_DRAFT_KEY,
  readOnboardingDraft,
  writeOnboardingDraft,
} from "./storage";

const createStorage = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
};

describe("onboarding draft storage", () => {
  it("round-trips the current step and entered values", () => {
    const storage = createStorage();
    writeOnboardingDraft(storage, 2, { fullName: "Kunal", learningGoals: ["Vocabulary"] });

    expect(readOnboardingDraft(storage, { timezone: "UTC" })).toEqual({
      step: 2,
      values: { timezone: "UTC", fullName: "Kunal", learningGoals: ["Vocabulary"] },
    });
  });

  it("migrates the previous step-only draft and clears both keys", () => {
    const storage = createStorage();
    storage.setItem(LEGACY_ONBOARDING_STEP_KEY, "1");

    expect(readOnboardingDraft(storage, { fullName: "" }).step).toBe(1);
    clearOnboardingDraft(storage);
    expect(storage.getItem(LEGACY_ONBOARDING_STEP_KEY)).toBeNull();
    expect(storage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull();
  });

  it("falls back safely when stored JSON is invalid", () => {
    const storage = createStorage();
    storage.setItem(ONBOARDING_DRAFT_KEY, "not-json");

    expect(readOnboardingDraft(storage, { fullName: "Default" })).toEqual({
      step: 0,
      values: { fullName: "Default" },
    });
  });
});
