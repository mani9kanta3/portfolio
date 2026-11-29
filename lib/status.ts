/**
 * Live status of the deployed projects, collected server-side by
 * app/api/status and cached there, so a visitor never waits on a cold start.
 */
/* The upstream eval payloads are plain JSON with no shared types, so they are
   read loosely here and narrowed into the types below. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { VISIBLE_PROJECTS } from "./projects";

export type ServiceState = "up" | "asleep" | "down";

export type ServiceStatus = {
  slug: string;
  title: string;
  state: ServiceState;
  latencyMs?: number;
  /** Selected booleans from a project's own /api/health, when it has one. */
  checks?: Record<string, boolean | string | number | null>;
};

export type SqlEval = {
  runAt: string;
  model: string;
  questions: number;
  executionAccuracy: number;
  byCategory: Record<string, { n: number; correct: number }>;
  refusalAccuracy: number;
  falseRefusals: number;
  firstAttemptFailures: number;
  rescued: number;
  meanAttempts: number;
  medianLatencyMs: number;
  totalTokens: number;
};

export type ScholarshipRun = {
  id: number;
  runAt: string;
  name: string;
  questionSet: string;
  questions: number;
  overall: number | null;
  threshold: number | null;
  groundedness: number | null;
  invented: number | null;
  abstentionPrecision: number | null;
};

export type Status = {
  checkedAt: string;
  services: ServiceStatus[];
  evals: { sql: SqlEval | null; scholarship: ScholarshipRun[] | null };
};

const TIMEOUT_MS = 8000;

async function probe(url: string) {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "User-Agent": "manikanta.tech status check" },
      cache: "no-store",
    });
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      // ping targets return HTML
    }
    return { ok: res.status < 500, status: res.status, json, ms: Date.now() - started };
  } catch {
    // A timeout almost always means a free-tier instance waking up.
    return { ok: false, status: 0, json: null, ms: Date.now() - started };
  }
}

const HEALTH_KEYS = [
  "read_only_confirmed",
  "schema_drifted",
  "tracing_authenticated",
  "query_log_writable",
  "tables",
];

export async function collectStatus(): Promise<Status> {
  const targets = VISIBLE_PROJECTS.filter((p) => p.api?.health || p.api?.ping);

  const servicesP = Promise.all(
    targets.map(async (p): Promise<ServiceStatus> => {
      const url = (p.api?.health || p.api?.ping)!;
      const r = await probe(url);
      const state: ServiceState = r.status === 0 ? "asleep" : r.ok ? "up" : "down";
      let checks: ServiceStatus["checks"];
      if (r.json && typeof r.json === "object") {
        const j = r.json as Record<string, unknown>;
        checks = {};
        for (const k of HEALTH_KEYS) {
          if (k in j) checks[k] = j[k] as boolean | string | number | null;
        }
        if (!Object.keys(checks).length) checks = undefined;
      }
      return { slug: p.slug, title: p.title, state, latencyMs: r.ms, checks };
    })
  );

  const sqlP = probe("https://sql-agent-api-b6tu.onrender.com/api/eval/latest").then((r) => {
    const j = r.json as Record<string, any> | null;
    if (!j || typeof j.execution_accuracy !== "number") return null;
    const byCategory: SqlEval["byCategory"] = {};
    for (const [k, v] of Object.entries<any>(j.by_category ?? {})) {
      byCategory[k] = { n: v.n, correct: v.correct };
    }
    return {
      runAt: j.run_at,
      model: j.model,
      questions: j.questions,
      executionAccuracy: j.execution_accuracy,
      byCategory,
      refusalAccuracy: j.refusal_accuracy,
      falseRefusals: j.false_refusals,
      firstAttemptFailures: j.first_attempt_failures,
      rescued: j.rescued_by_repair,
      meanAttempts: j.mean_attempts_to_success,
      medianLatencyMs: j.median_latency_ms,
      totalTokens: j.total_tokens,
    } satisfies SqlEval;
  });

  const scholP = probe("https://scholarship-api-ffzu.onrender.com/api/eval/latest").then((r) => {
    const j = r.json as { runs?: any[] } | null;
    if (!j?.runs?.length) return null;
    return j.runs
      .map(
        (run): ScholarshipRun => ({
          id: run.id,
          runAt: String(run.run_at),
          name: run.config?.name ?? run.config?.mode ?? "run",
          questionSet: run.config?.question_set ?? "original",
          questions: run.metrics?.questions ?? run.config?.questions ?? 0,
          overall: run.metrics?.overall_correctness ?? null,
          threshold: run.metrics?.threshold_correctness ?? null,
          groundedness: run.metrics?.groundedness ?? null,
          invented: run.metrics?.hallucinated_numbers ?? null,
          abstentionPrecision: run.metrics?.abstention_precision ?? null,
        })
      )
      .sort((a, b) => a.id - b.id);
  });

  const [services, sql, scholarship] = await Promise.all([servicesP, sqlP, scholP]);
  return { checkedAt: new Date().toISOString(), services, evals: { sql, scholarship } };
}
