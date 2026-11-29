"use client";

import { useState } from "react";

/**
 * Naive retrieval versus filter-first hybrid, on the numbers the project
 * actually measured. Retrieval counts come from the README's corpus analysis;
 * scores come from eval runs 1 and 3 (26 Aug 2026, 40 questions).
 */

const SURFACED = 54;
const INELIGIBLE = 44;

const ROWS: { label: string; naive: string; hybrid: string; better: "lower" | "higher" }[] = [
  { label: "Ineligible schemes reaching the model", naive: "44 of 54", hybrid: "0", better: "lower" },
  { label: "Threshold questions correct", naive: "0.833", hybrid: "0.917", better: "higher" },
  { label: "Groundedness", naive: "0.925", hybrid: "1.000", better: "higher" },
  { label: "Answers with an invented figure", naive: "0.075", hybrid: "0.000", better: "lower" },
  { label: "Overall correctness", naive: "0.800", hybrid: "0.875", better: "higher" },
];

export function NaiveVsHybrid() {
  const [mode, setMode] = useState<"naive" | "hybrid">("naive");
  const hybrid = mode === "hybrid";

  return (
    <div className="border-2 border-divider">
      <div role="tablist" aria-label="Retrieval mode" className="grid grid-cols-2 border-b-2 border-divider">
        {(["naive", "hybrid"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={[
              "label px-5 py-4 text-left transition-colors",
              m === "naive" ? "border-r-2 border-divider" : "",
              mode === m ? "bg-ink text-bg" : "text-muted hover:text-ink",
            ].join(" ")}
          >
            {m === "naive" ? "Naive semantic retrieval" : "Filter in SQL, then retrieve"}
          </button>
        ))}
      </div>

      <div className="p-5 sm:p-7">
        <div className="label mb-3 text-[10px] text-muted">
          Schemes put in front of the model across the test profiles
        </div>
        <div className="flex flex-wrap gap-[3px]" aria-hidden>
          {Array.from({ length: SURFACED }, (_, i) => {
            const bad = i >= SURFACED - INELIGIBLE;
            return (
              <span
                key={i}
                className="h-5 w-5 border-2 transition-all duration-500"
                style={{
                  transitionDelay: `${i * 8}ms`,
                  borderColor: bad ? "var(--accent)" : "var(--text)",
                  background: bad ? (hybrid ? "transparent" : "var(--accent)") : "var(--text)",
                  opacity: bad && hybrid ? 0.18 : 1,
                }}
              />
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted">
          {hybrid ? (
            <>
              <span className="font-semibold text-ink">0 ineligible.</span> The eligibility rules run as a SQL query
              first, and vector search only looks inside the schemes that survive.
            </>
          ) : (
            <>
              <span className="font-semibold text-accent">44 of 54, 81%, were schemes the student could not get.</span>{" "}
              Twelve schemes they did qualify for were never retrieved at all.
            </>
          )}
        </p>

        <table className="mt-7 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-edge">
              <th scope="col" className="label py-2.5 pr-4 text-[10px] text-muted">
                Measure, 40 questions
              </th>
              <th scope="col" className={`label py-2.5 pr-4 text-right text-[10px] ${!hybrid ? "text-accent" : "text-muted"}`}>
                Naive
              </th>
              <th scope="col" className={`label py-2.5 text-right text-[10px] ${hybrid ? "text-accent" : "text-muted"}`}>
                Hybrid
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-b border-edge">
                <td className="py-2.5 pr-4 text-ink">{r.label}</td>
                <td className={`py-2.5 pr-4 text-right font-mono ${!hybrid ? "font-bold text-ink" : "text-muted"}`}>{r.naive}</td>
                <td className={`py-2.5 text-right font-mono ${hybrid ? "font-bold text-accent" : "text-muted"}`}>{r.hybrid}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-muted">
          Eval runs 1 and 3, 26 Aug 2026. Retrieval counts from the corpus analysis in the project README. On 40
          questions one question moves a score by 0.025, so read small gaps as noise.
        </p>
      </div>
    </div>
  );
}
