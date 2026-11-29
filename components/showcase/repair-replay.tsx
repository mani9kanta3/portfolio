"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, ResetIcon, StepIcon } from "@/components/icons";

/**
 * A replay of one real question from the agent's published evaluation run
 * (2 Sep 2026, Q25, trace 3cefe699...). The error classes, repair prompts,
 * final SQL, latency and token count are copied from the run record and from
 * backend/app/prompts.py. The failing queries themselves are not stored in
 * the run record, so they are described, never invented.
 */

type Step = {
  node: string;
  kind: "info" | "error" | "repair" | "ok";
  title: string;
  body?: string;
  code?: string;
};

const FINAL_SQL = `SELECT t.prod_name, t.cat_name, t.sales_value
FROM (
  SELECT p.prod_name, c.cat_name,
         SUM(bi.line_total) AS sales_value,
         ROW_NUMBER() OVER (
           PARTITION BY c.cat_id
           ORDER BY SUM(bi.line_total) DESC
         ) AS rn
  FROM bills AS b
  JOIN bill_items AS bi ON bi.bill_id = b.bill_id
  JOIN products   AS p  ON p.prod_id  = bi.prod_id
  JOIN categories AS c  ON c.cat_id   = p.cat_id
  WHERE b.status <> 'CANCELLED'
    AND EXTRACT(YEAR FROM b.bill_dt) = 2026
  GROUP BY c.cat_id, c.cat_name, p.prod_id, p.prod_name
) AS t
WHERE t.rn <= 3
LIMIT 200`;

const STEPS: Step[] = [
  {
    node: "question",
    kind: "info",
    title: "Give me the top three products by sales value within each category in 2026.",
    body: "Q25 of 40, from the hard and ambiguous set. Ranking inside groups is where text-to-SQL usually breaks.",
  },
  {
    node: "select_schema",
    kind: "info",
    title: "Retrieve the relevant tables",
    body: "Semantic search over hand-written table descriptions sends 3 to 5 of the 15 tables to the prompt. The final query uses bills, bill_items, products and categories.",
  },
  {
    node: "generate · attempt 1",
    kind: "info",
    title: "Write a query",
    body: "The model writes its first query from the question and the selected schema.",
  },
  {
    node: "validate → execute",
    kind: "error",
    title: "SQLSTATE 42803 · grouping_error",
    body: "sqlglot passes it as a safe SELECT. PostgreSQL rejects it: a column is neither aggregated nor grouped.",
  },
  {
    node: "route_error",
    kind: "repair",
    title: "Repair strategy for grouping_error",
    code: "Every column in the SELECT list has to be either inside an aggregate like SUM or COUNT, or listed in the GROUP BY. [...] If you are ranking aggregates with a window function, work out the aggregate in a subquery or a CTE first and put the window function in the outer query.",
  },
  {
    node: "generate · attempt 2",
    kind: "info",
    title: "Rewrite with the history in state",
    body: "The failed query and its error travel in state, so the model cannot hand back the same query.",
  },
  {
    node: "validate → execute",
    kind: "error",
    title: "SQLSTATE 42P20 · windowing_error",
    body: "A new error: a window function sits where PostgreSQL will not accept one. This class was split out of grouping_error after an earlier eval run caught it.",
  },
  {
    node: "route_error",
    kind: "repair",
    title: "Repair strategy for windowing_error",
    code: "A window function is worked out after WHERE runs, so you cannot filter on it there and no rewrite of the WHERE clause will help. Put the whole query in a subquery or a CTE, give the window function an alias such as rn inside it, and filter on that alias in the OUTER query.",
  },
  {
    node: "generate · attempt 3",
    kind: "ok",
    title: "Query runs. Result set matches the gold answer.",
    code: FINAL_SQL,
  },
  {
    node: "answer",
    kind: "ok",
    title: "3 attempts · 50.9 s · 8,361 tokens · graded correct",
    body: "Top three per category across plumbing, electrical, paint, fasteners, tools, and cement and sand. Attempt 3 was also the last one the cap allows.",
  },
];

const TONE: Record<Step["kind"], string> = {
  info: "border-edge",
  error: "border-accent",
  repair: "border-ink",
  ok: "border-accent bg-surface",
};

export function RepairReplay() {
  const [shown, setShown] = useState(1);
  const [playing, setPlaying] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const done = shown >= STEPS.length;
  const running = playing && !done;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setShown((s) => s + 1), STEPS[shown]?.code ? 2200 : 1400);
    return () => window.clearTimeout(id);
  }, [running, shown]);

  useEffect(() => {
    if (shown <= 1) return;
    const last = listRef.current?.lastElementChild as HTMLElement | null;
    const r = last?.getBoundingClientRect();
    if (r && r.bottom > window.innerHeight - 40) {
      last?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [shown]);

  const btn =
    "label inline-flex items-center gap-2 border-2 border-edge px-3.5 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-40 disabled:hover:border-edge disabled:hover:text-ink";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={btn}
          onClick={() => {
            if (done) {
              setShown(1);
              setPlaying(true);
            } else setPlaying(!running);
          }}
        >
          {running ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
          {running ? "Pause" : done ? "Replay" : "Play"}
        </button>
        <button type="button" className={btn} disabled={done} onClick={() => setShown((s) => Math.min(s + 1, STEPS.length))}>
          <StepIcon className="h-3.5 w-3.5" /> Step
        </button>
        <button
          type="button"
          className={btn}
          disabled={shown === 1}
          onClick={() => {
            setPlaying(false);
            setShown(1);
          }}
        >
          <ResetIcon className="h-3.5 w-3.5" /> Reset
        </button>
        <span className="label ml-auto font-mono text-muted">
          {String(shown).padStart(2, "0")}/{STEPS.length}
        </span>
      </div>

      <ol ref={listRef} className="relative space-y-3 border-l-2 border-edge pl-5 sm:pl-7" aria-live="polite">
        {STEPS.slice(0, shown).map((s, i) => (
          <li key={i} className={`replay-step relative border-2 ${TONE[s.kind]} px-4 py-3.5 sm:px-5`}>
            <span
              aria-hidden
              className={`absolute -left-[27px] top-4 h-2.5 w-2.5 sm:-left-[35px] ${
                s.kind === "error" ? "bg-accent" : s.kind === "ok" ? "bg-accent" : "bg-edge"
              }`}
            />
            <div className="label mb-1.5 flex items-center gap-3 font-mono text-[10px] normal-case tracking-[0.06em] text-muted">
              <span>{s.node}</span>
              {s.kind === "error" && <span className="text-accent">failed</span>}
              {s.kind === "repair" && <span className="text-ink">repair prompt, verbatim</span>}
            </div>
            <div className={`font-semibold ${s.kind === "error" ? "text-accent" : "text-ink"}`}>{s.title}</div>
            {s.body && <p className="mt-1.5 max-w-[72ch] text-sm text-muted">{s.body}</p>}
            {s.code && (
              <pre className={`mt-3 overflow-x-auto border-l-2 border-accent bg-surface px-3.5 py-3 font-mono text-[12px] leading-[1.6] text-ink ${s.kind === "repair" ? "whitespace-pre-wrap" : "whitespace-pre"}`}>
                {s.code}
              </pre>
            )}
          </li>
        ))}
      </ol>

      <p className="mt-6 max-w-[72ch] text-xs text-muted">
        Replayed from the published run record, 2 Sep 2026, openai/gpt-oss-120b on Groq, trace{" "}
        <span className="font-mono">3cefe699…1a6ffa96</span>. The two failing queries are not stored in the record,
        so they are described here rather than reconstructed.
      </p>
    </div>
  );
}
