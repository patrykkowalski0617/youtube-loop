const INDENT = "  ";
const FORM_TAGS = new Set(["INPUT", "SELECT", "TEXTAREA"]);
const CHECKABLE_TYPES = new Set(["checkbox", "radio"]);

const quote = (value: string): string => JSON.stringify(value);

const collapse = (text: string): string => text.replace(/\s+/g, " ").trim();

function styleOf(el: HTMLElement): string {
  const declarations = Array.from(
    el.style,
    (name) => `${name}: ${el.style.getPropertyValue(name)}`,
  );
  return declarations.sort().join("; ");
}

function attributeValue(el: Element, name: string, value: string): string {
  if (name === "class") return value.split(/\s+/).filter(Boolean).sort().join(" ");
  if (name === "style" && el instanceof HTMLElement) return styleOf(el);
  return value;
}

function attributesOf(el: Element): string[] {
  return Array.from(el.attributes, (a) => ({
    name: a.name,
    value: attributeValue(el, a.name, a.value),
  }))
    .filter(({ name, value }) => !(name === "class" && value === ""))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ name, value }) => (value === "" ? name : `${name}=${quote(value)}`));
}

function formStateOf(el: Element): string[] {
  if (!FORM_TAGS.has(el.tagName)) return [];
  const field = el as HTMLInputElement;
  const state = [`.value=${quote(field.value)}`];
  if (el.tagName === "INPUT" && CHECKABLE_TYPES.has(field.type))
    state.push(`.checked=${field.checked}`);
  return state;
}

function linesOf(node: Node, depth: number): string[] {
  const pad = INDENT.repeat(depth);
  if (node.nodeType === Node.TEXT_NODE) {
    const text = collapse(node.textContent ?? "");
    return text ? [`${pad}${quote(text)}`] : [];
  }
  if (!(node instanceof Element)) return [];
  const tag = node.tagName.toLowerCase();
  const head = [tag, ...attributesOf(node), ...formStateOf(node)].join(" ");
  const children = Array.from(node.childNodes).flatMap((child) => linesOf(child, depth + 1));
  if (!children.length) return [`${pad}<${head} />`];
  return [`${pad}<${head}>`, ...children, `${pad}</${tag}>`];
}

export const normalizedTree = (root: Element): string => `${linesOf(root, 0).join("\n")}\n`;
