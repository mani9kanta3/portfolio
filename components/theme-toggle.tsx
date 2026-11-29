"use client";

import { useSyncExternalStore } from "react";
import { THEME_EVENT, getTheme, toggleTheme, type Theme } from "@/lib/theme";
import { MoonIcon, SunIcon } from "./icons";

/**
 * Icon button. Reads the theme the inline script in layout.tsx already set,
 * and listens for changes made by the palette, the terminal or the "t" key.
 */
function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}

export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  const dark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => toggleTheme()}
      aria-label={theme ? `Switch to ${dark ? "light" : "dark"} theme` : "Toggle theme"}
      title="Toggle theme (t)"
      className="grid h-10 w-10 place-items-center border-2 border-edge text-muted transition-colors hover:border-accent hover:text-accent"
    >
      <span className={theme ? "" : "invisible"}>
        {dark ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
      </span>
    </button>
  );
}
