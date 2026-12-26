// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, render } from "@testing-library/react";

import { ScrubField } from "./ScrubField";

const FIELD_ID = "scrub";
const SCRUB = { step: 1, read: Number, format: String, commit: () => undefined };

function renderInShadow(value: string): {
  rerender: (next: string) => void;
  input: HTMLInputElement;
} {
  const host = document.body.appendChild(document.createElement("div"));
  const container = host.attachShadow({ mode: "open" }).appendChild(document.createElement("div"));
  const field = (v: string) => (
    <ScrubField id={FIELD_ID} value={v} commit={() => undefined} scrub={SCRUB} />
  );
  const view = render(field(value), { container });
  const input = container.querySelector("input");
  if (!input) throw new Error("no input");
  return {
    rerender: (next) => {
      view.rerender(field(next));
    },
    input,
  };
}

describe("ScrubField", () => {
  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
  });

  it("follows the value while the field is idle", () => {
    const { rerender, input } = renderInShadow("1");
    rerender("2");
    expect(input.value).toBe("2");
  });

  it("leaves what is being typed alone in a shadow root, where the page sees only the host", () => {
    const { rerender, input } = renderInShadow("1");
    input.focus();
    input.value = "1.5";
    rerender("2");
    expect(input.value).toBe("1.5");
  });
});
