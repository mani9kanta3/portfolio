import { execSync } from "node:child_process";

export type BuildInfo = {
  sha: string;
  shortSha: string;
  builtAt: string;
  repo: string;
};

const REPO = "https://github.com/mani9kanta3/portfolio";

function localSha(): string {
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
}

/**
 * Which commit this deploy was built from. Vercel provides the SHA as an env
 * var; locally we ask git. Computed at build time for static pages, so the
 * timestamp is the build, not the visit.
 */
export function getBuildInfo(): BuildInfo {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || localSha() || "unknown";
  return {
    sha,
    shortSha: sha === "unknown" ? "dev" : sha.slice(0, 7),
    builtAt: new Date().toISOString(),
    repo: REPO,
  };
}
