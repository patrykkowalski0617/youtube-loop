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
      for (const declaration of declarations)
        rules.push({
          key: `${context}|${selector.text}|${declaration}`,
          context,
          selector,
          prop: declaration.split(":")[0],
        });
  });
  return numbered(rules);
}

function numbered(rules) {
  const seen = new Map();
  return rules.map((rule) => {
    const nth = (seen.get(rule.key) ?? 0) + 1;
    seen.set(rule.key, nth);
    return { ...rule, key: `${rule.key}#${nth}` };
  });
}

const before = rulesOf(beforePath);
const after = rulesOf(afterPath);

const problems = [];
const positions = new Map(after.map((rule, index) => [rule.key, index]));
const known = new Set(before.map((rule) => rule.key));
for (const { key } of before) if (!positions.has(key)) problems.push(`declaration lost: ${key}`);
for (const { key } of after) if (!known.has(key)) problems.push(`declaration added: ${key}`);

const competing = (a, b) => a === b || a.startsWith(`${b}-`) || b.startsWith(`${a}-`);

const mayMatchSameElement = (a, b) =>
  a.context === b.context &&
  a.selector.specificity === b.selector.specificity &&
  competing(a.prop, b.prop) &&
  a.selector.subject.some((token) => b.selector.subject.includes(token));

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
console.log(`css order guard: ${after.length} declarations, same set, no competing pair reordered`);
