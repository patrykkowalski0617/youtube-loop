// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { useInlineField } from "./useInlineField";

const [onSave, onDone] = [vi.fn(), vi.fn()];

function Field() {
  const { field, save, saveTyped } = useInlineField(onSave, onDone);
  return (
    <>
      <input ref={field} defaultValue="blues" onBlur={saveTyped} />
      <button
        onClick={() => {
          save("jazz");
        }}
      />
    </>
  );
}

const input = (): HTMLInputElement => screen.getByRole("textbox");

beforeEach(() => {
  vi.clearAllMocks();
  render(<Field />);
});

afterEach(cleanup);

it("opens with its text selected", () => {
  expect(document.activeElement).toBe(input());
  expect(input().selectionEnd).toBe("blues".length);
});

it("saves what was typed once, though leaving follows the enter key", () => {
  fireEvent.change(input(), { target: { value: "rock" } });
  fireEvent.keyDown(input(), { key: "Enter" });
  fireEvent.blur(input());
  expect(onSave.mock.calls).toEqual([["rock"]]);
  expect(onDone).toHaveBeenCalledOnce();
});

it("drops what was typed on the escape key", () => {
  fireEvent.keyDown(input(), { key: "Escape" });
  fireEvent.blur(input());
  expect(onSave).not.toHaveBeenCalled();
  expect(onDone).toHaveBeenCalledOnce();
});

it("saves a text picked from elsewhere", () => {
  fireEvent.click(screen.getByRole("button"));
  expect(onSave.mock.calls).toEqual([["jazz"]]);
});
