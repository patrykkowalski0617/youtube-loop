import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const VERSION_AT_END = / \(v(\d+\.\d+\.\d+)\)$/;
const ATTRIBUTION = /co-authored-by|generated with|noreply@anthropic|🤖/i;
const COMMENT = /^#.*$/gm;

const partsOf = (version) => version.split(".").map(Number);

export function isNewer(next, previous) {
  const [a, b] = [partsOf(next), partsOf(previous)];
  const at = a.findIndex((part, i) => part !== b[i]);
  return at >= 0 && a[at] > b[at];
}

export function commitProblems(message, staged, previous) {
  const text = message.replace(COMMENT, "").trim();
  const subject = text.split("\n")[0];
  const named = VERSION_AT_END.exec(subject)?.[1];
  const problems = [];
  if (previous) {
    if (!named) problems.push("The subject has to end with the version, like (v1.2.3)");
    else if (named !== staged)
      problems.push(`The subject says ${named}, the staged manifest.json says ${staged}`);
    if (!isNewer(staged, previous))
      problems.push(`manifest.json has to go up: it says ${staged}, the last commit ${previous}`);
  }
  if (ATTRIBUTION.test(text)) problems.push("The user is the sole author: no attribution lines");
  return problems;
}

const versionAt = (revision) => {
  const manifest = execFileSync("git", ["show", `${revision}:manifest.json`], { encoding: "utf8" });
  return JSON.parse(manifest).version;
};

const isJoining = () => {
  try {
    execFileSync("git", ["rev-parse", "-q", "--verify", "MERGE_HEAD"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const message = readFileSync(process.argv[2], "utf8");
  const previous = isJoining() ? null : versionAt("HEAD");
  const problems = commitProblems(message, versionAt(""), previous);
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
}
