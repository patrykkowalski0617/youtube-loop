import { existsSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const KILOBYTE = 1024;
const PAGE_LIMIT_KB = 900;
const FORBIDDEN_ON_PAGE = ["firestore", "identitytoolkit"];
const IMPORTED = /["'`(]((?:\.{1,2}\/|assets\/)[\w./-]+\.js)["'`)]/g;

export function reachableFrom(entries, read) {
  const reached = new Set();
  const waiting = [...entries];
  for (let file = waiting.pop(); file; file = waiting.pop()) {
    if (reached.has(file)) continue;
    const text = read(file);
    if (text === null) continue;
    reached.add(file);
    for (const [, target] of text.matchAll(IMPORTED))
      waiting.push(target.startsWith(".") ? posix.join(posix.dirname(file), target) : target);
  }
  return [...reached];
}

function check() {
  const at = (file) => join(DIST, file);
  const read = (file) => (existsSync(at(file)) ? readFileSync(at(file), "utf8") : null);
  const { content_scripts: scripts } = JSON.parse(readFileSync(at("manifest.json"), "utf8"));
  const files = reachableFrom(
    scripts.flatMap(({ js }) => js),
    read,
  );
  const problems = files.flatMap((file) =>
    FORBIDDEN_ON_PAGE.filter((word) => read(file).includes(word)).map(
      (word) => `${file} contains ${word}: the Firebase SDK must stay out of the page`,
    ),
  );
  const size = files.reduce((sum, file) => sum + statSync(at(file)).size, 0) / KILOBYTE;
  if (size > PAGE_LIMIT_KB)
    problems.push(`The page loads ${Math.round(size)} KB of scripts, over ${PAGE_LIMIT_KB} KB`);
  if (files.length <= scripts.length) problems.push("No chunk of the content script was found");
  for (const problem of problems) console.error(problem);
  console.log(`Page scripts: ${files.length} files, ${Math.round(size)} KB`);
  if (problems.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) check();
