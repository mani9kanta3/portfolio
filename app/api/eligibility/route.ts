/**
 * Proxy to the Scholarship Assistant's /api/eligibility.
 *
 * That endpoint is a SQL filter with no model call, so letting visitors try it
 * costs nothing in tokens. The proxy whitelists and range-checks every field
 * before forwarding, and allows a generous cold-start window.
 */
export const maxDuration = 60;

const UPSTREAM = "https://scholarship-api-ffzu.onrender.com/api/eligibility";

const CATEGORIES = new Set(["SC", "ST", "OBC", "EWS", "GEN", "MINORITY"]);
const GENDERS = new Set(["MALE", "FEMALE", "OTHER"]);
const LEVELS = new Set(["SCHOOL", "DIPLOMA", "UG", "PG", "PHD"]);

// Per-instance, best effort. Enough to stop a loop hammering the free tier.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

function num(v: unknown, min: number, max: number): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error("out of range");
  return n;
}

function pick(v: unknown, allowed: Set<string>): string | null {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).toUpperCase();
  if (!allowed.has(s)) throw new Error("not allowed");
  return s;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  let profile: Record<string, unknown>;
  try {
    const body = (await request.json()) as { profile?: Record<string, unknown> };
    const p = body.profile ?? {};
    const state = p.state ? String(p.state).slice(0, 40).replace(/[^A-Za-z &.-]/g, "") : null;
    profile = {
      percentage: num(p.percentage, 0, 100),
      cgpa: num(p.cgpa, 0, 10),
      income: num(p.income, 0, 100_000_000),
      age: p.age ? Math.round(num(p.age, 5, 100)!) : null,
      category: pick(p.category, CATEGORIES),
      gender: pick(p.gender, GENDERS),
      course_level: pick(p.course_level, LEVELS),
      state: state || null,
    };
  } catch {
    return Response.json({ error: "Check the values: one of them is out of range." }, { status: 400 });
  }

  try {
    const res = await fetch(UPSTREAM, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile }),
      signal: AbortSignal.timeout(55_000),
      cache: "no-store",
    });
    const data = await res.json();
    return Response.json(data, { status: res.ok ? 200 : 502 });
  } catch {
    return Response.json(
      { error: "The API did not wake up in time. Its free tier sleeps after 15 minutes. Try once more." },
      { status: 504 }
    );
  }
}
