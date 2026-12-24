import { readFileSync } from "node:fs";

import { selectorSpecificity } from "@csstools/selector-specificity";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error("usage: node scripts/compareCss.mjs <before.css> <after.css>");
  process.exit(2);
}

const contextOf = (node) => {
  const parts = [];
  for (let p = node.parent; p && p.type !== "root"; p = p.parent)
    if (p.type === "atrule") parts.unshift(`@${p.name} ${p.params}`);
  return parts.join(" ");
};

const subjectTokens = (compound) => {
  const tokens = [];
  compound.walk((n) => {
    if (n.type === "class") tokens.push(`.${n.value}`);
    if (n.type === "id") tokens.push(`#${n.value}`);
    if (n.type === "tag") tokens.push(n.value);
  });
  return tokens;
};

function selectorsOf(selectorText) {
  const out = [];
  selectorParser((root) => {
    root.each((selector) => {
      const compounds = [[]];
      selector.each((n) => {
        if (n.type === "combinator") compounds.push([]);
        else compounds.at(-1).push(n);
      });
      const last = selectorParser.selector({ nodes: [] });
      for (const n of compounds.at(-1)) last.append(n.clone());
      const s = selectorSpecificity(selector);
      out.push({
        text: selector.toString().trim(),
        specificity: `${s.a},${s.b},${s.c}`,
        subject: subjectTokens(last),
      });
    });
  }).processSync(selectorText);
  return out;
}

function rulesOf(path) {
  const root = postcss.parse(readFileSync(path, "utf8"));
  const rules = [];
  root.walkRules((rule) => {
    const context = contextOf(rule);
    const declarations = [];
    rule.each((d) => {
      if (d.type === "decl") declarations.push(`${d.prop}:${d.value}${d.important ? "!" : ""}`);
    });
    for (const selector of selectorsOf(rule.selector))
      rules.push({
        key: `${context}|${selector.text}|${declarations.join(";")}`,
        context,
        selector,
        props: new Set(declarations.map((d) => d.split(":")[0])),
      });
  });
  return rules;
}

const before = rulesOf(beforePath);
const after = rulesOf(afterPath);

const count = (rules) => {
  const map = new Map();
  for (const r of rules) map.set(r.key, (map.get(r.key) ?? 0) + 1);
  return map;
};

const problems = [];
const beforeCount = count(before);
const afterCount = count(after);
for (const [key, n] of beforeCount)
  if (afterCount.get(key) !== n) problems.push(`rule count changed: ${key}`);
for (const [key, n] of afterCount)
  if (!beforeCount.has(key)) problems.push(`rule added: ${key} (${n})`);

const mayMatchSameElement = (a, b) =>
  a.context === b.context &&
  a.selector.specificity === b.selector.specificity &&
  a.selector.subject.some((token) => b.selector.subject.includes(token)) &&
  [...a.props].some((prop) => b.props.has(prop));

const positions = new Map(after.map((r, index) => [r.key, index]));
for (let i = 0; i < before.length; i += 1)
  for (let j = i + 1; j < before.length; j += 1) {
    const a = before[i];
    const b = before[j];
    if (a.key === b.key || !mayMatchSameElement(a, b)) continue;
    const pa = positions.get(a.key);
    const pb = positions.get(b.key);
    if (pa !== undefined && pb !== undefined && pa > pb)
      problems.push(`order swapped: "${a.selector.text}" now after "${b.selector.text}"`);
  }

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`css order guard: ${after.length} rules, same set, no competing pair reordered`);
