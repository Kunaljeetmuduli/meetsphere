import { create } from "zustand";

const HAPTICS_KEY = "meetsphere-haptics";
const storedTheme = localStorage.getItem("meetsphere-theme");
const initialTheme = storedTheme === "dark" ? "dark" : "light";
const initialHaptics = localStorage.getItem(HAPTICS_KEY) === "enabled";

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme;
};

applyTheme(initialTheme);

export const useThemeStore = create((set) => ({
  theme: initialTheme,
  hapticsEnabled: initialHaptics,
  setTheme: (theme) => {
    const nextTheme = theme === "dark" ? "dark" : "light";
    localStorage.setItem("meetsphere-theme", nextTheme);
    applyTheme(nextTheme);
    set({ theme: nextTheme });
  },
  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === "dark" ? "light" : "dark";
      localStorage.setItem("meetsphere-theme", nextTheme);
      applyTheme(nextTheme);
      return { theme: nextTheme };
    }),
  setHapticsEnabled: (enabled) => {
    const nextValue = Boolean(enabled);
    localStorage.setItem(HAPTICS_KEY, nextValue ? "enabled" : "disabled");
    set({ hapticsEnabled: nextValue });
  },
}));

export { HAPTICS_KEY };
