"use client";

import { useChrome } from "@/components/chrome/chrome-provider";

const FACTS = [
  "0/40 unsafe queries",
  "118 tests, SQL agent",
  "0.92 threshold accuracy",
  "0 invented figures",
  "12 SQLSTATE repair strategies",
  "Stock can never be oversold",
  "Every number has a source",
];

/** A slow marquee of live service states and headline facts. */
export function LiveTicker() {
  const { status } = useChrome();
  const services = typeof status === "object" ? status.services : [];
  const sql = typeof status === "object" ? status.evals.sql : null;

  const items: { text: string; time?: string; dot?: "up" | "asleep" | "down" }[] = [
    ...services.map((s) => ({
      text: `${s.title} ${s.state === "up" ? "up ·" : s.state}`,
      time: s.state === "up" ? `${((s.latencyMs ?? 0) / 1000).toFixed(1)}s` : undefined,
      dot: s.state,
    })),
    ...(sql ? [{ text: `Agent eval ${(sql.executionAccuracy * 100).toFixed(1)}% on ${sql.questions} questions` }] : []),
    ...FACTS.map((text) => ({ text })),
  ];

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-2.5 whitespace-nowrap px-7">
          {it.dot ? (
            <span
              className={`inline-block h-2 w-2 ${
                it.dot === "up" ? "bg-accent" : it.dot === "asleep" ? "border-2 border-muted" : "bg-muted"
              }`}
            />
          ) : (
            <span className="text-accent">/</span>
          )}
          {it.text}
          {it.time && <span className="normal-case">{it.time}</span>}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      aria-label="Live status and headline facts"
      className="ticker label group relative flex overflow-hidden border-b-2 border-divider bg-ink py-3.5 text-[11px] font-semibold tracking-[0.16em] text-bg"
    >
      <div className="ticker-track flex group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
