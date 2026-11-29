"use client";

import { useSyncExternalStore } from "react";
import type { ServiceState } from "@/lib/status";
import { useChrome } from "./chrome-provider";

const SHORT: Record<string, string> = {
  "sql-analyst-agent": "sql-agent",
  "anvil-hardware": "anvil",
  "scholarship-assistant": "scholarship",
  ecopackai: "ecopack",
  "medicare-hms": "medicare",
};

function Dot({ state }: { state: ServiceState | "loading" }) {
  const cls =
    state === "up"
      ? "bg-accent"
      : state === "asleep"
        ? "border-2 border-muted"
        : state === "down"
          ? "bg-muted"
          : "animate-pulse bg-edge";
  return <span aria-hidden className={`inline-block h-2 w-2 ${cls}`} />;
}

const hydTime = () =>
  new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

function everyFifteenSeconds(cb: () => void) {
  const id = window.setInterval(cb, 15_000);
  return () => window.clearInterval(id);
}

const never = () => () => {};

/** Time in Hyderabad, rendered only on the client so SSR never disagrees. */
function useHyderabadTime() {
  return useSyncExternalStore(everyFifteenSeconds, hydTime, () => null);
}

/** A thin IDE-style bar along the bottom edge. Desktop only. */
export function StatusBar() {
  const { status, build, open } = useChrome();
  const time = useHyderabadTime();
  const mac = useSyncExternalStore(
    never,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false
  );

  const services = typeof status === "object" ? status.services : [];

  return (
    <div
      aria-label="Site status"
      className="label fixed inset-x-0 bottom-0 z-40 hidden h-8 items-center gap-5 border-t-2 border-divider bg-bg px-5 text-[10px] font-semibold tracking-[0.12em] text-muted md:flex md:px-14"
    >
      <button
        type="button"
        onClick={() => open("terminal")}
        title="Live health, cached for five minutes. Type 'status' in the terminal for details."
        className="flex items-center gap-4 hover:text-ink"
      >
        {status === "loading" && (
          <span className="flex items-center gap-2">
            <Dot state="loading" /> checking services
          </span>
        )}
        {status === "error" && <span>status unavailable</span>}
        {services.map((s) => (
          <span key={s.slug} className="flex items-center gap-1.5" title={`${s.title}: ${s.state}`}>
            <Dot state={s.state} />
            <span className="hidden lg:inline">{SHORT[s.slug] ?? s.slug}</span>
            <span className="sr-only">{s.state}</span>
          </span>
        ))}
      </button>

      <span className="flex-1" />

      <a
        href={build.sha === "unknown" ? build.repo : `${build.repo}/commit/${build.sha}`}
        target="_blank"
        rel="noopener noreferrer"
        title={`Built ${new Date(build.builtAt).toUTCString()}`}
        className="font-mono normal-case tracking-normal hover:text-accent"
      >
        build {build.shortSha}
      </a>

      <span className="hidden lg:inline" suppressHydrationWarning>
        HYD {time ?? "--:--"} IST
      </span>

      <button type="button" onClick={() => open("palette")} className="flex items-center gap-1.5 hover:text-ink">
        <kbd className="border border-edge px-1 font-mono normal-case tracking-normal">{mac ? "⌘K" : "Ctrl K"}</kbd>
        commands
      </button>
      <button type="button" onClick={() => open("help")} className="flex items-center gap-1.5 hover:text-ink">
        <kbd className="border border-edge px-1 font-mono">?</kbd>
        keys
      </button>
    </div>
  );
}
