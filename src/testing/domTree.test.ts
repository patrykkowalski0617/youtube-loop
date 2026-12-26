// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { normalizedTree } from "./domTree";

function parse(html: string): Element {
  const host = document.createElement("div");
  host.innerHTML = html;
  const root = host.firstElementChild;
  if (!root) throw new Error("no root");
  return root;
}

describe("normalizedTree", () => {
  it("sorts attributes and class names so their order does not matter", () => {
    const a = parse('<div id="x" class="b a" title="t"></div>');
    const b = parse('<div title="t" class="a  b" id="x"></div>');
    expect(normalizedTree(a)).toBe(normalizedTree(b));
    expect(normalizedTree(a)).toBe('<div class="a b" id="x" title="t" />\n');
  });

  it("indents children and drops whitespace-only text", () => {
    const tree = parse("<ul>\n  <li>  one\n two </li>\n  <li></li>\n</ul>");
    expect(normalizedTree(tree)).toBe('<ul>\n  <li>\n    "one two"\n  </li>\n  <li />\n</ul>\n');
  });

  it("keeps boolean attributes bare and drops an empty class", () => {
    expect(normalizedTree(parse('<p hidden class=""></p>'))).toBe("<p hidden />\n");
  });

  it("normalises inline style regardless of how it was written", () => {
    const a = parse('<i style="width:50%;left:25%"></i>');
    const b = parse('<i style="left: 25%; width: 50%;"></i>');
    expect(normalizedTree(a)).toBe(normalizedTree(b));
    expect(normalizedTree(a)).toBe('<i style="left: 25%; width: 50%" />\n');
  });

  it("records the live value and checked state of form fields", () => {
    const form = parse('<form><input type="radio" value="a"><input value="1"></form>');
    const radio = form.querySelector<HTMLInputElement>('[type="radio"]');
    const text = form.querySelector<HTMLInputElement>('[value="1"]');
    if (!radio || !text) throw new Error("no fields");
    radio.checked = true;
    text.value = "2";
    expect(normalizedTree(form)).toContain(
      '<input type="radio" value="a" .value="a" .checked=true />',
    );
    expect(normalizedTree(form)).toContain('<input value="1" .value="2" />');
  });

  it("ignores comments", () => {
    expect(normalizedTree(parse("<b><!-- x -->y</b>"))).toBe('<b>\n  "y"\n</b>\n');
  });

  it("descends into a shadow root and leaves its stylesheet out", () => {
    const host = parse('<div id="host"></div>');
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<style>p { color: red; }</style><p>inside</p>";
    expect(normalizedTree(host)).toBe(
      '<div id="host">\n  <#shadow-root>\n    <p>\n      "inside"\n    </p>\n  </#shadow-root>\n</div>\n',
    );
  });
});
