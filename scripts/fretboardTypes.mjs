import { spawnSync } from "node:child_process";
import { realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const PACKAGE_DIR = realpathSync("node_modules/@patryk/instrument");
const OUT_DIR = resolve("node_modules/.fretboard-types");
const PRIVATE_NAME_ERROR = "TS4023";
const SUBPATH_IMPORTS = { "#*": ["./*", "./*.d.ts", "./*/index.d.ts"] };

const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

rmSync(OUT_DIR, { recursive: true, force: true });
const emit = spawnSync(
  process.execPath,
  [
    tsc,
    "-p",
    join(PACKAGE_DIR, "tsconfig.lib.json"),
    "--noEmit",
    "false",
    "--declaration",
    "--emitDeclarationOnly",
    "--rootDir",
    join(PACKAGE_DIR, "src"),
    "--outDir",
    OUT_DIR,
  ],
  { encoding: "utf8" },
);
const failures = emit.stdout
  .split("\n")
  .filter((line) => line.includes("error TS") && !line.includes(PRIVATE_NAME_ERROR));
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

writeFileSync(
  join(OUT_DIR, "package.json"),
  JSON.stringify({ type: "module", imports: SUBPATH_IMPORTS }),
);
