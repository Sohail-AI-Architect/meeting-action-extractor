"use client";
import { useTheme } from "./ThemeProvider";

/** Accessible theme toggle button. */
export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const isLight = mounted && theme === "light";
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      type="button"
      className="chip theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
    >
      <span aria-hidden="true">{isLight ? "☾" : "☀"}</span>
      <span className="theme-toggle-text">{isLight ? "Dark" : "Light"}</span>
    </button>
  );
}
