import { readFileSync } from "node:fs";

const BASELINES = new URL("../baselines/", import.meta.url);

export function againstBaseline(found, known) {
  const accepted = new Set(known);
  const present = new Set(found);
  return {
    added: [...present].filter((item) => !accepted.has(item)).sort(),
    settled: [...accepted].filter((item) => !present.has(item)).sort(),
  };
}

export function reportAgainstBaseline(name, found, advice) {
  const file = `${name}.json`;
  const known = JSON.parse(readFileSync(new URL(file, BASELINES), "utf8"));
  const { added, settled } = againstBaseline(found, known);
  if (added.length) console.error(`${advice}\n${added.map((item) => `  ${item}`).join("\n")}`);
  if (settled.length)
    console.error(
      `No longer a problem, take it out of scripts/baselines/${file}:\n${settled.map((item) => `  ${item}`).join("\n")}`,
    );
  if (added.length || settled.length) process.exitCode = 1;
}
