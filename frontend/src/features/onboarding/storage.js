export const ONBOARDING_DRAFT_KEY = "meetsphere-onboarding-draft";
export const LEGACY_ONBOARDING_STEP_KEY = "meetsphere-onboarding-step";

const clampStep = (value) => Math.min(Math.max(Number(value) || 0, 0), 2);

export const readOnboardingDraft = (storage, defaultValues) => {
  try {
    const rawDraft = storage.getItem(ONBOARDING_DRAFT_KEY);
    const draft = rawDraft ? JSON.parse(rawDraft) : null;

    return {
      step: clampStep(draft?.step ?? storage.getItem(LEGACY_ONBOARDING_STEP_KEY)),
      values: { ...defaultValues, ...(draft?.values || {}) },
    };
  } catch {
    return { step: 0, values: defaultValues };
  }
};

export const writeOnboardingDraft = (storage, step, values) => {
  storage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify({ step: clampStep(step), values }));
  storage.removeItem(LEGACY_ONBOARDING_STEP_KEY);
};

export const clearOnboardingDraft = (storage) => {
  storage.removeItem(ONBOARDING_DRAFT_KEY);
  storage.removeItem(LEGACY_ONBOARDING_STEP_KEY);
};
