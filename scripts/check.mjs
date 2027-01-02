import { spawn } from "node:child_process";
import { performance } from "node:perf_hooks";

const CONCURRENCY = 2;
const MS_PER_SECOND = 1000;
const QUICK_FLAG = "--quick";

const STATIC_STEPS = [
  "typecheck",
  "lint",
  "deadcode",
  "copies",
  "layers",
  "format:check",
  "lint:css",
  "structure",
  "guards",
];
const FULL_TESTS = ["test:app", "test:instrument"];
const QUICK_TESTS = ["test:app:changed", "test:instrument:changed"];

const isQuick = process.argv.includes(QUICK_FLAG);
const waiting = [...(isQuick ? QUICK_TESTS : FULL_TESTS), ...STATIC_STEPS];
const failed = [];

const run = (script) =>
  new Promise((resolve) => {
    const startedAt = performance.now();
    const output = [];
    const child = spawn("npm", ["run", "--silent", script], { shell: true });
    child.stdout.on("data", (data) => output.push(data));
    child.stderr.on("data", (data) => output.push(data));
    child.on("close", (code) => {
      const seconds = ((performance.now() - startedAt) / MS_PER_SECOND).toFixed(1);
      console.log(`${code === 0 ? "ok    " : "FAILED"} ${script} (${seconds}s)`);
      if (code !== 0) {
        failed.push(script);
        console.log(Buffer.concat(output).toString());
      }
      resolve();
    });
  });

async function lane() {
  for (let script = waiting.shift(); script; script = waiting.shift()) await run(script);
}

await Promise.all(Array.from({ length: CONCURRENCY }, lane));

if (failed.length) {
  console.log(`Failed: ${failed.join(", ")}`);
  process.exit(1);
}
