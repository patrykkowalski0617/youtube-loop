import { describe, expect, it } from "vitest";

import { singleRun } from "./singleRun";

const held = () => {
  const releases: (() => void)[] = [];
  const run = (): Promise<void> =>
    new Promise((resolve) => {
      releases.push(resolve);
    });
  return { releases, run };
};

const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe("singleRun", () => {
  it("does not start again while a run is going on", async () => {
    const { releases, run } = held();
    const { start } = singleRun(run);
    start();
    start();
    start();
    expect(releases).toHaveLength(1);
    releases[0]?.();
    await settle();
    expect(releases).toHaveLength(1);
    start();
    expect(releases).toHaveLength(2);
  });

  it("runs once more afterwards when asked to restart, however many times", async () => {
    const { releases, run } = held();
    const { start, restart } = singleRun(run);
    start();
    restart();
    restart();
    expect(releases).toHaveLength(1);
    releases[0]?.();
    await settle();
    expect(releases).toHaveLength(2);
    releases[1]?.();
    await settle();
    expect(releases).toHaveLength(2);
  });

  it("restarts at once when nothing is running", () => {
    const { releases, run } = held();
    singleRun(run).restart();
    expect(releases).toHaveLength(1);
  });

  it("can start again after a run that failed", async () => {
    let runs = 0;
    const { start } = singleRun(() => {
      runs++;
      return Promise.reject(new Error("broken"));
    });
    start();
    await settle();
    start();
    expect(runs).toBe(2);
  });
});
