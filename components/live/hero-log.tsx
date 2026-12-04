"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useChrome } from "@/components/chrome/chrome-provider";
import type { Status } from "@/lib/status";

type Entry = { cmd: string; out: string; tone: "ok" | "dim" | "warn" };

const HOST: Record<string, string> = {
  "sql-analyst-agent": "sql-agent/api/health",
  "scholarship-assistant": "scholarship/api/health",
  "anvil-hardware": "anvil/api/",
  ecopackai: "ecopackai/",
};

const secs = (ms?: number) => (ms == null ? "" : ` · ${(ms / 1000).toFixed(1)}s`);

function entries(status: Status): Entry[] {
  const list: Entry[] = [];
  for (const s of status.services) {
    const c = s.checks;
    const detail =
      c && "read_only_confirmed" in c
        ? ` · read_only=${c.read_only_confirmed} · schema_drift=${c.schema_drifted}`
        : "";
    list.push({
      cmd: `curl ${HOST[s.slug] ?? s.slug}`,
      out:
        s.state === "up"
          ? `200 ok${detail}${secs(s.latencyMs)}`
          : s.state === "asleep"
            ? "asleep. Free tier, wakes on the first request."
            : "down. Checked again in a minute.",
      tone: s.state === "up" ? "ok" : s.state === "asleep" ? "dim" : "warn",
    });
  }
  const sql = status.evals.sql;
  if (sql) {
    list.splice(1, 0, {
      cmd: "curl sql-agent/api/eval/latest",
      out: `execution_accuracy=${sql.executionAccuracy.toFixed(3)} · rescued ${sql.rescued}/${sql.firstAttemptFailures} · ${sql.questions} questions`,
      tone: "ok",
    });
  }
  return list;
}

const RM = "(prefers-reduced-motion: reduce)";
const prefersReduced = () => window.matchMedia(RM).matches;
function subscribeMotion(cb: () => void) {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/**
 * A small typed log in the hero that runs real health checks, one line at a
 * time. Every value comes from /api/status, refreshed every minute.
 */
export function HeroLog() {
  const { status } = useChrome();
  const list = useMemo(() => (typeof status === "object" ? entries(status) : []), [status]);
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const reduced = useSyncExternalStore(subscribeMotion, prefersReduced, () => false);

  const current = list.length ? list[i % list.length] : null;
  const done = current ? typed >= current.cmd.length : false;

  useEffect(() => {
    if (!current || reduced) return;
    const id = window.setTimeout(
      () => {
        if (!done) setTyped((t) => t + 1);
        else {
          setTyped(0);
          setI((n) => n + 1);
        }
      },
      done ? 2600 : 34
    );
    return () => window.clearTimeout(id);
  }, [current, done, reduced, typed]);

  const tone = { ok: "text-ink", dim: "text-muted", warn: "text-accent" };
  const prev = list.length > 1 ? list[(i - 1 + list.length) % list.length] : null;

  return (
    <div
      aria-label="Live health checks of the deployed projects"
      className="mt-9 max-w-[560px] border-2 border-edge bg-surface font-mono text-[12px] leading-[1.7]"
    >
      <div className="label flex items-center justify-between border-b-2 border-edge px-3.5 py-2 text-[9px] text-muted">
        <span className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-1.5 w-1.5 animate-pulse bg-accent" />
          live · health checks
        </span>
        <span className="font-mono normal-case tracking-normal">every 60s</span>
      </div>
      <div className="h-[88px] overflow-hidden px-3.5 py-2.5" aria-live="off">
        {!current && (
          <div className="text-muted">
            <span className="text-accent">$</span> {status === "error" ? "status endpoint unreachable" : "checking services…"}
          </div>
        )}
        {reduced &&
          list.slice(0, 2).map((e) => (
            <div key={e.cmd}>
              <div className="truncate text-muted">
                <span className="text-accent">$</span> {e.cmd}
              </div>
              <div className={`truncate ${tone[e.tone]}`}>{e.out}</div>
            </div>
          ))}
        {!reduced && current && (
          <>
            {prev && (
              <div className="opacity-50">
                <div className="truncate text-muted">
                  <span className="text-accent">$</span> {prev.cmd}
                </div>
                <div className={`truncate ${tone[prev.tone]}`}>{prev.out}</div>
              </div>
            )}
            <div className="truncate text-muted">
              <span className="text-accent">$</span> {current.cmd.slice(0, typed)}
              {!done && <span className="caret ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-accent" />}
            </div>
            {done && <div className={`log-line truncate ${tone[current.tone]}`}>{current.out}</div>}
          </>
        )}
      </div>
    </div>
  );
}
