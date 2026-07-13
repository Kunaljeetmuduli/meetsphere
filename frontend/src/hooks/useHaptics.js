import { useCallback } from "react";

import { useThemeStore } from "@/store/useThemeStore";

export const triggerHaptic = ({ enabled, pattern = 12, vibrate } = {}) => {
  if (!enabled) return false;
  const vibrateDevice = vibrate ?? (typeof navigator !== "undefined" ? navigator.vibrate?.bind(navigator) : undefined);
  if (typeof vibrateDevice !== "function") return false;
  vibrateDevice(pattern);
  return true;
};

const useHaptics = () => {
  const enabled = useThemeStore((state) => state.hapticsEnabled);
  return useCallback((pattern) => triggerHaptic({ enabled, pattern }), [enabled]);
};

export default useHaptics;
