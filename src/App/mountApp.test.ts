// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { act } from "@testing-library/react";

import { installChromeMock } from "@/testing/chromeMock";

import { mountApp } from "./mountApp";

const surfaceOf = (): ShadowRoot | null =>
  document.getElementById("ytloop-root")?.shadowRoot ?? null;

describe("mountApp", () => {
  it("renders the extension inside a shadow root on the page, once", async () => {
    installChromeMock();
    window.history.pushState({}, "", "/watch?v=video");
    await act(async () => {
      mountApp();
      mountApp();
      await Promise.resolve();
    });
    expect(document.querySelectorAll("#ytloop-root")).toHaveLength(1);
    expect(surfaceOf()?.getElementById("ytloop-surface")).not.toBeNull();
    expect(surfaceOf()?.getElementById("ytloop-drawer-handle")).not.toBeNull();
    expect(document.getElementById("ytloop-drawer-handle")).toBeNull();
  });
});
