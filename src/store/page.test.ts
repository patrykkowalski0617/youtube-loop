import { describe, expect, it, vi } from "vitest";

import { notePageChanged, watchPage } from "./page";

describe("page changes", () => {
  it("tells watchers about each change until they stop watching", () => {
    const watcher = vi.fn();
    const stop = watchPage(watcher);
    notePageChanged();
    notePageChanged();
    stop();
    notePageChanged();
    expect(watcher).toHaveBeenCalledTimes(2);
  });
});
