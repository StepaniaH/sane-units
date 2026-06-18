import { useState, useEffect, useCallback, useMemo } from "react";

export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const stored = window.localStorage.getItem("saneunits.theme");
      if (stored === "light") return false;
      if (stored === "dark") return true;
    } catch {
      // Ignore storage failures.
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const theme = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("saneunits.theme", theme);
    } catch {
      // Ignore storage failures.
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((prev) => !prev), []);

  return { theme: isDark ? "dark" : "light", setTheme: (t) => setIsDark(t === "dark"), isDark, toggleTheme };
}
