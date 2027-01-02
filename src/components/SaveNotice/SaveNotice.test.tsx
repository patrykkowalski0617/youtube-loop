// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, render, screen } from "@testing-library/react";

import { setPlayerState } from "@/player";

import { SaveNotice } from "./SaveNotice";

afterEach(() => {
  cleanup();
  setPlayerState({ saveFailed: false });
});

describe("SaveNotice", () => {
  it("is there only while changes are not being saved", () => {
    render(<SaveNotice />);
    expect(screen.queryByRole("alert")).toBeNull();
    act(() => {
      setPlayerState({ saveFailed: true });
    });
    expect(screen.getByRole("alert").textContent).toContain("not being saved");
    act(() => {
      setPlayerState({ saveFailed: false });
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
