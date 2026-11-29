/**
 * Theme state lives on <html class="dark">, set before paint by the inline
 * script in layout.tsx. Anything that changes it goes through here, so the
 * toggle, the command palette and the terminal all stay in step.
 */
export type Theme = "light" | "dark";

export const THEME_EVENT = "themechange";

export function getTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private mode or blocked storage. The switch still works for this visit.
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

export function toggleTheme(): Theme {
  const next = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}
