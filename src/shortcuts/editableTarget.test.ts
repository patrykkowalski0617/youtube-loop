// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { isEditableTarget } from "./editableTarget";

describe("isEditableTarget", () => {
  beforeEach(() => {
    document.body.innerHTML =
      '<input id="field"><div id="plain"></div><div contenteditable="true"><span id="inside"></span></div>';
  });

  it("recognises the fields a person types into", () => {
    expect(isEditableTarget(document.getElementById("field"))).toBe(true);
    expect(isEditableTarget(document.getElementById("plain"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });

  it("recognises a caret sitting inside a rich text area", () => {
    expect(isEditableTarget(document.getElementById("inside"))).toBe(true);
  });

  it("protects typing even when the event is reported against another element", () => {
    document.getElementById("field")?.focus();
    expect(isEditableTarget(document.getElementById("plain"))).toBe(true);
  });

  it("does not mistake a switch or a radio for a text field", () => {
    document.body.innerHTML =
      '<input id="switch" type="checkbox"><input id="radio" type="radio"><button id="btn"></button>';
    for (const id of ["switch", "radio", "btn"]) {
      const node = document.getElementById(id);
      node?.focus();
      expect(isEditableTarget(node)).toBe(false);
    }
  });

  it("recognises every flavour of rich text and a select", () => {
    document.body.innerHTML =
      '<div contenteditable="plaintext-only"><b id="plain-only"></b></div><div contenteditable><i id="bare"></i></div><div contenteditable="false"><i id="off"></i></div><select id="pick"></select>';
    expect(isEditableTarget(document.getElementById("plain-only"))).toBe(true);
    expect(isEditableTarget(document.getElementById("bare"))).toBe(true);
    expect(isEditableTarget(document.getElementById("pick"))).toBe(true);
    expect(isEditableTarget(document.getElementById("off"))).toBe(false);
  });

  it("finds the focused field inside a shadow root", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const field = document.createElement("input");
    host.attachShadow({ mode: "open" }).append(field);
    field.focus();
    expect(isEditableTarget(host)).toBe(true);
  });

  it("stops protecting once the field loses focus", () => {
    const field = document.getElementById("field");
    field?.focus();
    (field as HTMLInputElement | null)?.blur();
    expect(isEditableTarget(document.getElementById("plain"))).toBe(false);
  });
});
