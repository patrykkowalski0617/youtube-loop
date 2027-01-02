import { readdirSync } from "node:fs";
import { basename, dirname } from "node:path";

import { reportAgainstBaseline } from "./baseline.mjs";
import { filesUnder, isCode, isTest, SOURCE_ROOTS, textOf } from "./sources.mjs";

const LOGIC_FOLDERS =
  /^src\/(core|storage|sync|player|audio|background)\/|^packages\/instrument\/src\/utils\/|\/(helpers|hooks)\//;
const HAS_LOGIC = /=>|\bfunction\b/;
const EXTENSION = /\.tsx?$/;

export const needsTest = (path, text) =>
  LOGIC_FOLDERS.test(path) && !path.endsWith("/index.ts") && HAS_LOGIC.test(text);

export const isTestOf = (path, file) =>
  isTest(file) && file.startsWith(`${basename(path).replace(EXTENSION, "")}.`);

const hasTest = (path) => readdirSync(dirname(path)).some((file) => isTestOf(path, file));

export function checkUntested() {
  const untested = SOURCE_ROOTS.flatMap(filesUnder)
    .filter(isCode)
    .filter((path) => needsTest(path, textOf(path)) && !hasTest(path));
  reportAgainstBaseline("untested", untested, "Logic needs a test file next to it:");
}
