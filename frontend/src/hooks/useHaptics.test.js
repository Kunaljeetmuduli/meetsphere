import { describe, expect, it, vi } from "vitest";

import { triggerHaptic } from "./useHaptics";

describe("triggerHaptic", () => {
  it("does nothing when the preference is disabled", () => {
    const vibrate = vi.fn();
    expect(triggerHaptic({ enabled: false, vibrate })).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("safely falls back when vibration is unavailable", () => {
    expect(triggerHaptic({ enabled: true, vibrate: null })).toBe(false);
  });

  it("uses the requested pattern after opt in", () => {
    const vibrate = vi.fn();
    expect(triggerHaptic({ enabled: true, pattern: [12, 20, 12], vibrate })).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([12, 20, 12]);
  });
});
