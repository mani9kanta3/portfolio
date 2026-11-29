"use client";

import { useEffect, useState } from "react";

/**
 * Calls the Scholarship Assistant's real /api/eligibility through this site's
 * proxy. It is the SQL filter stage on its own: no model call, no tokens, so
 * it is safe to leave open to visitors.
 */

type Match = {
  id: string | number;
  name: string;
  provider?: string;
  amount_text?: string;
  deadline?: string | null;
  source_url?: string;
  match_reasons?: unknown;
  unchecked_rules?: unknown;
};
type NearMiss = { id: string | number; name: string; provider?: string; source_url?: string; missed_by?: unknown };
type Result = { matches: Match[]; near_misses: NearMiss[]; total_schemes: number };

const asList = (v: unknown): string[] =>
  Array.isArray(v)
    ? v.map((x) => (typeof x === "string" ? x : typeof x === "object" && x ? Object.values(x).join(": ") : String(x)))
    : typeof v === "string" && v
      ? [v]
      : [];

const field =
  "w-full border-2 border-edge bg-bg px-3 py-2.5 text-[15px] text-ink outline-none transition-colors focus:border-accent";
const lbl = "label mb-1.5 block text-[10px] text-muted";

export function EligibilityDemo() {
  const [form, setForm] = useState({
    percentage: "82",
    cgpa: "",
    income: "250000",
    age: "20",
    category: "OBC",
    gender: "FEMALE",
    course_level: "UG",
    state: "",
  });
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => setSlow(true), 3500);
    return () => window.clearTimeout(id);
  }, [loading]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSlow(false);
    setError(null);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "The API returned an error.");
      setResult(data as Result);
      setMs(Math.round(performance.now() - t0));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-0 border-2 border-divider lg:grid-cols-[340px_1fr]">
      <form onSubmit={submit} className="border-b-2 border-divider p-5 sm:p-6 lg:border-b-0 lg:border-r-2">
        <div className="label mb-5 text-accent">Student profile</div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={lbl} htmlFor="el-pct">
              Marks %
            </label>
            <input id="el-pct" className={field} inputMode="decimal" value={form.percentage} onChange={set("percentage")} />
          </div>
          <div>
            <label className={lbl} htmlFor="el-cgpa">
              or CGPA /10
            </label>
            <input id="el-cgpa" className={field} inputMode="decimal" value={form.cgpa} onChange={set("cgpa")} />
          </div>
          <div className="col-span-2">
            <label className={lbl} htmlFor="el-inc">
              Family income, ₹ per year
            </label>
            <input id="el-inc" className={field} inputMode="numeric" value={form.income} onChange={set("income")} />
          </div>
          <div>
            <label className={lbl} htmlFor="el-age">
              Age
            </label>
            <input id="el-age" className={field} inputMode="numeric" value={form.age} onChange={set("age")} />
          </div>
          <div>
            <label className={lbl} htmlFor="el-lvl">
              Course
            </label>
            <select id="el-lvl" className={field} value={form.course_level} onChange={set("course_level")}>
              {["", "SCHOOL", "DIPLOMA", "UG", "PG", "PHD"].map((v) => (
                <option key={v} value={v}>
                  {v || "Any"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={lbl} htmlFor="el-cat">
              Category
            </label>
            <select id="el-cat" className={field} value={form.category} onChange={set("category")}>
              {["", "GEN", "OBC", "SC", "ST", "EWS", "MINORITY"].map((v) => (
                <option key={v} value={v}>
                  {v || "Any"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={lbl} htmlFor="el-gen">
              Gender
            </label>
            <select id="el-gen" className={field} value={form.gender} onChange={set("gender")}>
              {["", "FEMALE", "MALE", "OTHER"].map((v) => (
                <option key={v} value={v}>
                  {v || "Any"}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className={lbl} htmlFor="el-state">
              State, optional
            </label>
            <input id="el-state" className={field} placeholder="e.g. Telangana" value={form.state} onChange={set("state")} />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="label mt-5 w-full bg-accent px-5 py-3.5 text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {loading ? "Filtering…" : "Run the SQL filter"}
        </button>
        <p className="mt-3 text-xs text-muted">
          No model is called here, so this costs nothing to run. This site does not store what you type.
        </p>
      </form>

      <div className="min-h-[320px] p-5 sm:p-6" aria-live="polite">
        {!result && !loading && !error && (
          <div className="flex h-full flex-col justify-center text-muted">
            <div className="label mb-3 text-[10px]">Output</div>
            <p className="max-w-[48ch] text-sm">
              Run the filter to see which schemes survive. This is the stage that runs before any vector search, so the
              model only ever sees schemes the student can actually apply for.
            </p>
          </div>
        )}
        {loading && (
          <div className="font-mono text-sm text-muted">
            <div>POST /api/eligibility …</div>
            {slow && (
              <div className="mt-2 text-accent">
                The free-tier API is waking up. This first call can take up to a minute.
              </div>
            )}
          </div>
        )}
        {error && <div className="border-l-2 border-accent pl-3 text-sm text-accent">{error}</div>}
        {result && !loading && (
          <div>
            <div className="label mb-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] normal-case tracking-[0.04em] text-muted">
              <span>
                <span className="text-accent">{result.matches.length}</span> eligible of {result.total_schemes} schemes
              </span>
              <span>{result.near_misses.length} near misses</span>
              {ms != null && <span>{(ms / 1000).toFixed(1)} s round trip</span>}
            </div>
            {result.matches.length === 0 && (
              <p className="text-sm text-muted">No scheme in the corpus matches this profile. The assistant would say so.</p>
            )}
            <ul className="space-y-3">
              {result.matches.slice(0, 8).map((m) => {
                const past = m.deadline && m.deadline < today;
                const reasons = asList(m.match_reasons);
                const unchecked = asList(m.unchecked_rules);
                return (
                  <li key={m.id} className="border-2 border-edge px-4 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <a
                        href={m.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-ink hover:text-accent"
                      >
                        {m.name}
                      </a>
                      {m.amount_text && <span className="text-sm font-semibold text-accent">{m.amount_text}</span>}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
                      {m.provider && <span>{m.provider}</span>}
                      {m.deadline && (
                        <span className={past ? "text-accent" : ""}>
                          Deadline {m.deadline}
                          {past ? ", passed" : ""}
                        </span>
                      )}
                    </div>
                    {reasons.length > 0 && (
                      <div className="mt-2 font-mono text-[11px] text-muted">✓ {reasons.join(" · ")}</div>
                    )}
                    {unchecked.length > 0 && (
                      <div className="mt-1 font-mono text-[11px] text-muted">? not checked: {unchecked.join(" · ")}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            {result.matches.length > 8 && (
              <p className="mt-2 text-xs text-muted">and {result.matches.length - 8} more.</p>
            )}
            {result.near_misses.length > 0 && (
              <div className="mt-6">
                <div className="label mb-2 text-[10px] text-muted">Near misses, and what they missed by</div>
                <ul className="space-y-1.5">
                  {result.near_misses.slice(0, 5).map((n) => (
                    <li key={n.id} className="text-sm">
                      <span className="text-ink">{n.name}</span>
                      <span className="font-mono text-xs text-muted"> · {asList(n.missed_by).join(", ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
