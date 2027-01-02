// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { useSurfaceNode } from "./useSurfaceNode";

const mount = (initial: Element | null) =>
  renderHook(({ host }: { host: Element | null }) => useSurfaceNode(host, "surface", "inside"), {
    initialProps: { host: initial },
  });

describe("useSurfaceNode", () => {
  afterEach(cleanup);

  it("puts one surface into the host and hands over the node inside it", () => {
    const host = document.createElement("div");
    const { result } = mount(host);
    expect(result.current?.id).toBe("inside");
    expect(host.querySelectorAll("#surface")).toHaveLength(1);
    expect(host.querySelector("#surface")?.shadowRoot?.contains(result.current)).toBe(true);
  });

  it("moves with the host and leaves nothing in the old one", () => {
    const [first, second] = [document.createElement("div"), document.createElement("div")];
    const { rerender, unmount } = mount(first);
    rerender({ host: second });
    expect([first.childElementCount, second.childElementCount]).toEqual([0, 1]);
    unmount();
    expect(second.childElementCount).toBe(0);
  });

  it("has no node while there is no host", () => {
    expect(mount(null).result.current).toBeNull();
  });
});
