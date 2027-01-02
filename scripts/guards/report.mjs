export function reportFound(found, advice) {
  if (!found.length) return;
  const problems = [...new Set(found)].sort().map((item) => `  ${item}`);
  console.error(`${advice}\n${problems.join("\n")}`);
  process.exitCode = 1;
}
