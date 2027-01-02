import postcss from "postcss";

import { reportAgainstBaseline } from "./baseline.mjs";
import { filesUnder, isCode, textOf } from "./sources.mjs";

const TOKENS = "src/styles/tokens.css";
const DICTIONARY = "src/i18n/en.ts";
const DICTIONARIES = [DICTIONARY, "src/i18n/pl.ts"];
const SMALLEST_REPEATED_LIST = 3;
const YOUTUBE_CLASS = /^ytp-/;

const isWordIn = (text, word) => new RegExp(`(?<![\\w-])${word}(?![\\w-])`).test(text);

export function unusedTokens(tokens, everythingElse) {
  const names = new Set();
  postcss.parse(tokens).walkDecls(/^--/, ({ prop }) => names.add(prop));
  const uses = `${tokens.replace(/^\s*--[\w-]+:/gm, "")}\n${everythingElse}`;
  return [...names].filter((name) => !isWordIn(uses, name));
}

export function unusedClasses(css, code) {
  const names = new Set();
  postcss.parse(css).walkRules(({ selector }) => {
    for (const [, name] of selector.matchAll(/\.([\w-]+)/g)) names.add(name);
  });
  const stems = [...code.matchAll(/([\w-]+-)\$\{/g)].map(([, stem]) => stem);
  return [...names].filter(
    (name) =>
      !YOUTUBE_CLASS.test(name) &&
      !isWordIn(code, name) &&
      !stems.some((stem) => name.startsWith(stem)),
  );
}

export function unusedStrings(dictionary, code) {
  const names = new Set([...dictionary.matchAll(/^\s+(\w+):/gm)].map(([, name]) => name));
  return [...names].filter((name) => !isWordIn(code, name));
}

export function repeatedSelectorLists(css) {
  const seen = new Map();
  postcss.parse(css).walkRules((rule) => {
    if (rule.selectors.length < SMALLEST_REPEATED_LIST) return;
    const key = `${rule.parent.params ?? ""}|${[...rule.selectors].sort().join()}`;
    seen.set(key, [...(seen.get(key) ?? []), rule.selectors[0]]);
  });
  return [...seen.values()].filter((rules) => rules.length > 1).map(([first]) => first);
}

export function checkUnused() {
  const files = [...filesUnder("src"), ...filesUnder("packages/instrument/src")];
  const read = (wanted) => files.filter(wanted).map(textOf).join("\n");
  const code = read((path) => isCode(path) && !DICTIONARIES.includes(path));
  const css = read((path) => path.endsWith(".css") && path !== TOKENS);
  const found = [
    ...unusedTokens(textOf(TOKENS), `${css}\n${code}`).map((name) => `token ${name}`),
    ...unusedClasses(css, code).map((name) => `class ${name}`),
    ...unusedStrings(textOf(DICTIONARY), code).map((name) => `string ${name}`),
    ...files
      .filter((path) => path.endsWith(".css"))
      .flatMap((path) =>
        repeatedSelectorLists(textOf(path)).map((first) => `selector list in ${path}: ${first}`),
      ),
  ];
  reportAgainstBaseline("unused", found, "Nothing uses it, or the same list of selectors repeats:");
}
