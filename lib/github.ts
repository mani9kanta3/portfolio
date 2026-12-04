/**
 * Recent commits across the repos this site features, pulled from GitHub's
 * public API and cached for ten minutes. Only repos that appear on the site
 * are read, so nothing unrelated ever shows up.
 */
import { VISIBLE_PROJECTS } from "./projects";

export type Commit = {
  repo: string;
  project: string;
  slug?: string;
  sha: string;
  message: string;
  date: string;
  url: string;
};

export type RepoActivity = {
  repo: string;
  project: string;
  slug?: string;
  pushedAt: string | null;
};

// Commits whose messages discuss content since removed from the site.
const EXCLUDED = new Set([
  "64c3f5d68c6ec8c754375f283ace5a7ebf61aafa",
  "f17cd4503c0bcc514da97bf00e1e7234cbfc8fcf",
]);

const REPOS: { full: string; project: string; slug?: string }[] = [
  { full: "mani9kanta3/portfolio", project: "This site" },
  ...VISIBLE_PROJECTS.filter((p) => p.repo).map((p) => ({
    full: p.repo!.replace(/^https:\/\/github\.com\//i, "").toLowerCase(),
    project: p.title,
    slug: p.slug,
  })),
];

const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  "User-Agent": "manikanta.tech",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

async function repoCommits(r: (typeof REPOS)[number]): Promise<Commit[]> {
  try {
    const res = await fetch(`https://api.github.com/repos/${r.full}/commits?per_page=6`, {
      headers,
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      sha: string;
      html_url: string;
      commit: { message: string; author: { date: string } | null; committer: { date: string } | null };
    }[];
    return data
      .filter((c) => !EXCLUDED.has(c.sha))
      .map((c) => ({
        repo: r.full,
        project: r.project,
        slug: r.slug,
        sha: c.sha,
        message: c.commit.message.split("\n")[0].slice(0, 120),
        date: c.commit.author?.date ?? c.commit.committer?.date ?? "",
        url: c.html_url,
      }))
      .filter((c) => !/^Merge (pull request|branch)/.test(c.message));
  } catch {
    return [];
  }
}

export async function getActivity(): Promise<{ commits: Commit[]; repos: RepoActivity[]; fetchedAt: string }> {
  const perRepo = await Promise.all(REPOS.map(repoCommits));
  const commits = perRepo
    .flat()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const repos = REPOS.map((r, i) => ({
    repo: r.full,
    project: r.project,
    slug: r.slug,
    pushedAt: perRepo[i][0]?.date ?? null,
  }));
  return { commits, repos, fetchedAt: new Date().toISOString() };
}
