// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { placeNode } from "@/testing/layout";

import { useRowInView } from "./useRowInView";

const ROW_HEIGHT = 20;
const LIST_HEIGHT = 60;
const LIST_TOP = 500;

const listScrolledTo = (scrollTop: number): HTMLElement => {
  const list = document.createElement("div");
  for (let row = 0; row < 10; row += 1) {
    const node = document.createElement("p");
    const top = row * ROW_HEIGHT;
    Object.defineProperty(node, "offsetTop", { value: LIST_TOP + top });
    placeNode(node, { bottom: top + ROW_HEIGHT - scrollTop });
    list.append(node);
  }
  Object.defineProperty(list, "offsetTop", { value: LIST_TOP });
  placeNode(list, { bottom: LIST_HEIGHT });
  list.scrollTop = scrollTop;
  return list;
};

const scrolledFor = (row: number, scrollTop: number): number => {
  const list = listScrolledTo(scrollTop);
  renderHook(() => {
    useRowInView({ current: list }, row);
  });
  return list.scrollTop;
};

describe("useRowInView", () => {
  afterEach(cleanup);

  it("leaves the list alone while the row and the one after it are seen", () => {
    expect(scrolledFor(1, 0)).toBe(0);
  });

  it("brings the row to the top once the next one would be out of sight", () => {
    expect(scrolledFor(2, 0)).toBe(2 * ROW_HEIGHT);
  });

  it("goes back to a row above", () => {
    expect(scrolledFor(1, 100)).toBe(ROW_HEIGHT);
  });

  it("does nothing for a row that is not there", () => {
    expect(scrolledFor(-1, 40)).toBe(40);
  });
});
