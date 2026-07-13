import { afterEach, describe, expect, it } from "vitest";

import { HAPTICS_KEY, useThemeStore } from "./useThemeStore";

describe("haptics preference", () => {
  afterEach(() => {
    localStorage.removeItem(HAPTICS_KEY);
    useThemeStore.setState({ hapticsEnabled: false });
  });

  it("persists explicit opt in and opt out on this device", () => {
    useThemeStore.getState().setHapticsEnabled(true);
    expect(useThemeStore.getState().hapticsEnabled).toBe(true);
    expect(localStorage.getItem(HAPTICS_KEY)).toBe("enabled");

    useThemeStore.getState().setHapticsEnabled(false);
    expect(localStorage.getItem(HAPTICS_KEY)).toBe("disabled");
  });
});
