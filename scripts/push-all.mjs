// Pushes the current branch to GitHub in order: `origin` first, then the
// DeepTrustx-AI repository. If a push fails, the script stops there.
// Only commits are sent, and nothing is ever force-pushed.
// `npm run push:all -- --dry-run` checks both without sending anything.
import { spawnSync } from "node:child_process";

const targets = ["origin", "https://github.com/DeepTrustx-AI/course-enrollment.git"];
const dryRun = process.argv.includes("--dry-run");

function read(...args) {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr || result.error?.message);
    process.exit(1);
  }
  return result.stdout.trim();
}

const branch = read("branch", "--show-current");
if (!branch) {
  console.error("You are not on a branch. Switch to one first.");
  process.exit(1);
}
// Fixed up front so both repositories get exactly the same commit.
const commit = read("rev-parse", "HEAD");

if (read("status", "--porcelain")) {
  console.warn("Note: you have uncommitted changes. They will not be pushed.");
}

for (const [index, target] of targets.entries()) {
  console.log(`\n[${index + 1}/${targets.length}] ${branch} (${commit.slice(0, 7)}) -> ${target}`);
  const args = ["push", ...(dryRun ? ["--dry-run"] : []), target, `${commit}:refs/heads/${branch}`];
  if (spawnSync("git", args, { stdio: "inherit" }).status !== 0) {
    console.error(`\nPush to ${target} failed. Stopped here.`);
    process.exit(1);
  }
}
console.log(dryRun ? "\nDry run finished. Nothing was sent." : "\nBoth repositories are up to date.");
