"use client";

import { useChrome } from "@/components/chrome/chrome-provider";

const fmt = (n: number | null | undefined, d = 3) => (n == null ? "n/a" : n.toFixed(d));
const day = (iso: string) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso.slice(0, 10) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

function Shell({ title, endpoint, children }: { title: string; endpoint: string; children: React.ReactNode }) {
  return (
    <div className="border-2 border-divider">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-divider px-5 py-3">
        <span className="label flex items-center gap-2 text-accent">
          <span aria-hidden className="inline-block h-2 w-2 animate-pulse bg-accent" />
          {title}
        </span>
        <a
          href={endpoint}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[11px] text-muted hover:text-accent"
        >
          GET {endpoint.replace(/^https:\/\//, "")} ↗
        </a>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function Pending({ status }: { status: string }) {
  return (
    <p className="font-mono text-sm text-muted">
      {status === "loading"
        ? "Reading the cached copy…"
        : "The project API is asleep and the cache has nothing yet. The link above returns the same data directly."}
    </p>
  );
}

export function LiveEval({ project }: { project: "sql" | "scholarship" }) {
  const { status } = useChrome();

  if (project === "sql") {
    const endpoint = "https://sql-agent-api-b6tu.onrender.com/api/eval/latest";
    const s = typeof status === "object" ? status.evals.sql : null;
    return (
      <Shell title="Latest published run" endpoint={endpoint}>
        {!s ? (
          <Pending status={typeof status === "string" ? status : "empty"} />
        ) : (
          <div>
            <div className="mb-5 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs text-muted">
              <span>{day(s.runAt)}</span>
              <span>{s.model}</span>
              <span>{s.questions} questions</span>
              <span>{(s.totalTokens / 1000).toFixed(0)}k tokens</span>
            </div>
            <div className="space-y-2.5">
              {Object.entries(s.byCategory).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr_48px] items-center gap-3 text-sm sm:grid-cols-[160px_1fr_56px]">
                  <span className="truncate text-ink">{k.replace(/_/g, " ")}</span>
                  <span className="flex gap-[3px]" aria-hidden>
                    {Array.from({ length: v.n }, (_, i) => (
                      <span key={i} className={`h-3 flex-1 ${i < v.correct ? "bg-accent" : "border border-edge"}`} />
                    ))}
                  </span>
                  <span className="text-right font-mono text-ink">
                    {v.correct}/{v.n}
                  </span>
                </div>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t-2 border-edge pt-5 text-sm sm:grid-cols-4">
              {[
                ["Execution accuracy", `${(s.executionAccuracy * 100).toFixed(1)}%`],
                ["Rescued by repair", `${s.rescued}/${s.firstAttemptFailures}`],
                ["False refusals", String(s.falseRefusals)],
                ["Median latency", `${(s.medianLatencyMs / 1000).toFixed(1)} s`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="label text-[10px] text-muted">{k}</dt>
                  <dd className="mt-1 font-mono text-lg font-bold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Shell>
    );
  }

  const endpoint = "https://scholarship-api-ffzu.onrender.com/api/eval/latest";
  const runs = typeof status === "object" ? status.evals.scholarship : null;
  return (
    <Shell title="Every published run" endpoint={endpoint}>
      {!runs ? (
        <Pending status={typeof status === "string" ? status : "empty"} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-edge">
                {["Run", "Date", "Question set", "Config", "Overall", "Threshold", "Invented"].map((h, i) => (
                  <th key={h} scope="col" className={`label py-2 pr-3 text-[10px] text-muted ${i >= 4 ? "text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-b border-edge">
                  <td className="py-2 pr-3 font-mono text-muted">{r.id}</td>
                  <td className="py-2 pr-3 whitespace-nowrap text-muted">{day(r.runAt)}</td>
                  <td className="py-2 pr-3 text-ink">
                    {r.questionSet === "original" ? "original" : r.questionSet}, {r.questions}
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs text-ink">{r.name}</td>
                  <td className="py-2 pr-3 text-right font-mono text-ink">{fmt(r.overall)}</td>
                  <td className="py-2 pr-3 text-right font-mono text-ink">{fmt(r.threshold)}</td>
                  <td className="py-2 text-right font-mono text-ink">{fmt(r.invented)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted">
            The headline numbers on this page come from the original 40-question comparison. Later runs use a held-out
            set and a newer model, so compare runs within a set, not across sets.
          </p>
        </div>
      )}
    </Shell>
  );
}
