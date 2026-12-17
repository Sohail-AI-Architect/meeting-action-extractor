"use client";
import { useTheme } from "./ThemeProvider";

/** Accessible theme toggle button. */
export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      className="chip theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
    >
      <span aria-hidden="true">{mounted && theme === "light" ? "☀️" : "🌙"}</span>
      <span className="theme-toggle-text">{mounted && theme === "light" ? "Light" : "Dark"}</span>
    </button>
  );
}
