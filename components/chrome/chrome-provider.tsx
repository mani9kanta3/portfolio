"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Status } from "@/lib/status";
import type { BuildInfo } from "@/lib/build-info";
import { toggleTheme } from "@/lib/theme";
import { CommandPalette } from "./command-palette";
import { Terminal } from "./terminal";
import { HelpOverlay } from "./help-overlay";
import { StatusBar } from "./status-bar";
import { DebugLayer } from "./debug-layer";

export type Panel = "palette" | "terminal" | "help" | null;
export type StatusState = Status | "loading" | "error";

type ChromeContext = {
  panel: Panel;
  open: (p: Exclude<Panel, null>) => void;
  close: () => void;
  debug: boolean;
  setDebug: (v: boolean | ((d: boolean) => boolean)) => void;
  status: StatusState;
  build: BuildInfo;
  /** Scroll to a home page section, navigating home first if needed. */
  go: (id: string) => void;
  notify: (msg: string) => void;
};

const Ctx = createContext<ChromeContext | null>(null);

export function useChrome() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useChrome outside ChromeProvider");
  return c;
}

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const SECTION_KEYS: Record<string, string> = {
  w: "work",
  e: "experience",
  s: "stack",
  a: "about",
  c: "contact",
  h: "top",
};

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

let greeted = false;
function greet() {
  if (greeted) return;
  greeted = true;
  const art = [
    "                        _ _              _          ",
    "  _ __ ___   __ _ _ __ (_) | ____ _ _ __ | |_ __ _  ",
    " | '_ ` _ \\ / _` | '_ \\| | |/ / _` | '_ \\| __/ _` | ",
    " | | | | | | (_| | | | | |   < (_| | | | | || (_| |_",
    " |_| |_| |_|\\__,_|_| |_|_|_|\\_\\__,_|_| |_|\\__\\__,_(_)",
  ].join("\n");
  console.log(`%c${art}`, "color:#e05a0f;font-family:monospace;font-weight:bold");
  console.log(
    "%cReading the console? Good instinct.\n\n" +
      "Press ` for a terminal, Ctrl/⌘ K for commands, ? for shortcuts.\n" +
      "Source: https://github.com/mani9kanta3/portfolio\n" +
      "Hiring? pudimanikanta3@gmail.com",
    "font-family:monospace;line-height:1.5"
  );
}

export function ChromeProvider({
  build,
  children,
}: {
  build: BuildInfo;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel>(null);
  const [debug, setDebug] = useState(false);
  const [status, setStatus] = useState<StatusState>("loading");
  const [toast, setToast] = useState<string | null>(null);
  const panelRef = useRef<Panel>(null);
  useEffect(() => {
    panelRef.current = panel;
  }, [panel]);
  const returnFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((p: Exclude<Panel, null>) => {
    if (!panelRef.current) returnFocus.current = document.activeElement as HTMLElement | null;
    panelRef.current = p;
    setPanel(p);
  }, []);

  const close = useCallback(() => {
    panelRef.current = null;
    setPanel(null);
    // Hand focus back to whatever opened the panel.
    requestAnimationFrame(() => returnFocus.current?.focus?.());
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2400);
  }, []);

  const go = useCallback(
    (id: string) => {
      if (pathname === "/") {
        const el = id === "top" ? document.body : document.getElementById(id);
        if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
        else el?.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", id === "top" ? "/" : `/#${id}`);
      } else {
        router.push(id === "top" ? "/" : `/#${id}`);
      }
    },
    [pathname, router]
  );

  // Status is re-read every minute while the tab is visible. The route is
  // cached server-side for five minutes, so each read is a cheap cache hit,
  // never a wait on a sleeping free-tier API.
  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/status", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((s: Status) => alive && setStatus(s))
        .catch(() => alive && setStatus((prev) => (typeof prev === "object" ? prev : "error")));
    };
    load();
    const id = window.setInterval(load, 60_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  useEffect(() => {
    greet();
  }, []);

  useEffect(() => {
    let chord = 0; // timestamp of a pending "g"
    let k = 0;

    function moveProject(dir: 1 | -1) {
      const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project]"));
      if (!cards.length) return;
      const offset = 90;
      const tops = cards.map((c) => c.getBoundingClientRect().top - offset);
      let target: HTMLElement | undefined;
      if (dir === 1) target = cards.find((_, i) => tops[i] > 2);
      else target = [...cards].reverse().find((_, i) => tops[cards.length - 1 - i] < -2);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      target?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    }

    function onKey(e: KeyboardEvent) {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      // Konami works anywhere outside a text field.
      if (!isTyping(e.target)) {
        if (key === KONAMI[k]) {
          k += 1;
          if (k === KONAMI.length) {
            k = 0;
            setDebug((d) => !d);
            return;
          }
        } else {
          k = key === KONAMI[0] ? 1 : 0;
        }
      }

      if ((e.metaKey || e.ctrlKey) && key === "k") {
        e.preventDefault();
        if (panelRef.current === "palette") close();
        else open("palette");
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (panelRef.current) return; // the open panel handles its own keys
      if (isTyping(e.target)) return;

      if (chord && Date.now() - chord < 1200 && SECTION_KEYS[key]) {
        chord = 0;
        e.preventDefault();
        go(SECTION_KEYS[key]);
        return;
      }
      chord = 0;

      switch (e.key) {
        case "g":
          chord = Date.now();
          return;
        case "/":
          e.preventDefault();
          open("palette");
          return;
        case "`":
        case "~":
          e.preventDefault();
          open("terminal");
          return;
        case "?":
          e.preventDefault();
          open("help");
          return;
        case "t":
          toggleTheme();
          return;
        case "j":
          moveProject(1);
          return;
        case "k":
          moveProject(-1);
          return;
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go, open]);

  const value: ChromeContext = {
    panel,
    open,
    close,
    debug,
    setDebug,
    status,
    build,
    go,
    notify,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <StatusBar />
      {panel === "palette" && <CommandPalette />}
      {panel === "terminal" && <Terminal />}
      {panel === "help" && <HelpOverlay />}
      {debug && <DebugLayer />}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 left-1/2 z-[120] -translate-x-1/2 md:bottom-12"
      >
        {toast && (
          <div className="label border-2 border-divider bg-ink px-4 py-3 text-bg">{toast}</div>
        )}
      </div>
    </Ctx.Provider>
  );
}
