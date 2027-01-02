import { existsSync } from "node:fs";

import { reportAgainstBaseline } from "./baseline.mjs";
import { filesUnder, isCode, textOf } from "./sources.mjs";

const LOGIC_FOLDERS =
  /^src\/(core|storage|sync|player|audio|background)\/|^packages\/instrument\/src\/utils\/|\/(helpers|hooks)\//;
const HAS_LOGIC = /=>|\bfunction\b/;
const EXTENSION = /\.tsx?$/;

export const needsTest = (path, text) =>
  LOGIC_FOLDERS.test(path) && !path.endsWith("/index.ts") && HAS_LOGIC.test(text);

const hasTest = (path) =>
  ["ts", "tsx"].some((extension) => existsSync(path.replace(EXTENSION, `.test.${extension}`)));

export function checkUntested() {
  const untested = filesUnder("src")
    .filter(isCode)
    .filter((path) => needsTest(path, textOf(path)) && !hasTest(path));
  reportAgainstBaseline("untested", untested, "Logic needs a test file next to it:");
}
