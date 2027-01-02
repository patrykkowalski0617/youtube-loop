import { reportAgainstBaseline } from "./baseline.mjs";
import { filesUnder, isCode, SOURCE_ROOTS, textOf } from "./sources.mjs";

const TOP_LEVEL = /^(?:export )?(?:const|function) (\w+)/;
const IGNORED_FOLDERS = /^src\/(i18n|testing)\//;

const withoutSpaces = (text) => text.replace(/\s+/g, " ").trim();

export function declarationsIn(text) {
  const found = [];
  let current = null;
  for (const line of text.split("\n")) {
    const name = TOP_LEVEL.exec(line)?.[1];
    if (name) found.push((current = { name, lines: [line.replace(/^export /, "")] }));
    else if (/^[\s})\]]/.test(line) && current) current.lines.push(line);
    else if (line) current = null;
  }
  return found.map(({ name, lines }) => ({ name, body: withoutSpaces(lines.join("\n")) }));
}

export function repeatedIn(files) {
  const places = new Map();
  for (const { path, text } of files)
    for (const { name, body } of declarationsIn(text))
      places.set(body, { name, paths: [...(places.get(body)?.paths ?? []), path] });
  return [...places.values()]
    .filter(({ paths }) => new Set(paths).size > 1)
    .map(({ name, paths }) => `${name}: ${[...new Set(paths)].sort().join(", ")}`);
}

const codeUnder = (root) =>
  filesUnder(root)
    .filter((path) => isCode(path) && !IGNORED_FOLDERS.test(path))
    .map((path) => ({ path, text: textOf(path) }));

export function checkRepeated() {
  reportAgainstBaseline(
    "repeated",
    SOURCE_ROOTS.flatMap((root) => repeatedIn(codeUnder(root))),
    "The same declaration stands in more than one file, keep one and import it:",
  );
}
