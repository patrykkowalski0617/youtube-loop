// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

import { swallow } from "./swallow";

it("keeps an event from the browser and from the nodes around", () => {
  const around = vi.fn();
  const node = document.createElement("div");
  const button = node.appendChild(document.createElement("button"));
  node.addEventListener("click", around);
  button.addEventListener("click", swallow);
  const click = new MouseEvent("click", { bubbles: true, cancelable: true });
  button.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
  expect(around).not.toHaveBeenCalled();
});
