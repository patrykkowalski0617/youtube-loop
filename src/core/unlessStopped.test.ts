import { describe, expect, it } from "vitest";

import { unlessStopped } from "./unlessStopped";

const never = new Promise<string>(() => undefined);

describe("unlessStopped", () => {
  it("gives what the work gives", async () => {
    const { signal } = new AbortController();
    await expect(unlessStopped(Promise.resolve("song"), signal)).resolves.toBe("song");
  });

  it("does not wait for the work once stopped", async () => {
    const search = new AbortController();
    const result = unlessStopped(never, search.signal);
    search.abort();
    await expect(result).rejects.toThrow("stopped");
  });

  it("does not start waiting when already stopped", async () => {
    await expect(unlessStopped(never, AbortSignal.abort())).rejects.toThrow("stopped");
  });
});
