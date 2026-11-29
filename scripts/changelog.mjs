// Builds lib/changelog.json from this repository's git history.
//
// Runs before every build. Vercel clones shallowly, so if git returns fewer
// commits than the file already holds, the existing file is kept rather than
// overwritten with a shorter history.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "lib", "changelog.json");

// Commits whose messages discuss content since removed from the site are
// left out of the public log.
const EXCLUDE = new Set([
  "64c3f5d68c6ec8c754375f283ace5a7ebf61aafa",
  "f17cd4503c0bcc514da97bf00e1e7234cbfc8fcf",
]);

const SEP = "\u001e"; // record separator
const FS = "\u001f"; // field separator

let raw = "";
try {
  raw = execSync(`git log --no-merges --format=%H${FS}%aI${FS}%s${FS}%b${SEP}`, {
    stdio: ["ignore", "pipe", "ignore"],
    maxBuffer: 16 * 1024 * 1024,
  }).toString();
} catch {
  console.log("changelog: git unavailable, keeping existing file");
  process.exit(0);
}

const entries = raw
  .split(SEP)
  .map((r) => r.trim())
  .filter(Boolean)
  .map((r) => {
    const [sha, date, subject, body = ""] = r.split(FS);
    const paragraphs = body
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      // drop trailers such as Co-Authored-By
      .filter((p) => p && !/^[A-Za-z-]+:\s/.test(p));
    return { sha, date, subject: subject.trim(), body: paragraphs };
  })
  .filter((e) => !EXCLUDE.has(e.sha));

let existing = [];
try {
  existing = JSON.parse(fs.readFileSync(OUT, "utf8"));
} catch {
  // first run
}

if (entries.length < existing.length) {
  console.log(`changelog: shallow history (${entries.length} < ${existing.length}), keeping existing file`);
  process.exit(0);
}

fs.writeFileSync(OUT, JSON.stringify(entries, null, 2) + "\n");
console.log(`changelog: ${entries.length} commits written`);
