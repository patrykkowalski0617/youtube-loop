import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { onSaveOutcome, readAll, readKey, removeKeys, writeKeys } from "./chromeStorage";

const QUOTA = "QUOTA_BYTES quota exceeded";
const DELAY_MS = 5;

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock({ kept: 1 });
});

afterEach(uninstallChromeMock);

describe("chrome storage", () => {
  it("reads back what it wrote, also when the browser takes its time", async () => {
    mock.delayMs = DELAY_MS;
    await writeKeys({ written: 2 });
    expect(await readKey("written")).toBe(2);
    expect(await readAll()).toEqual({ kept: 1, written: 2 });
  });

  it("rejects when the browser refuses a write", async () => {
    mock.failures.set = QUOTA;
    await expect(writeKeys({ written: 2 })).rejects.toThrow(QUOTA);
    expect(mock.store).toEqual({ kept: 1 });
  });

  it("rejects when the browser refuses a removal or a read", async () => {
    mock.failures = { remove: "no removal", get: "no read" };
    await expect(removeKeys(["kept"])).rejects.toThrow("no removal");
    await expect(readKey("kept")).rejects.toThrow("no read");
  });
});

describe("onSaveOutcome", () => {
  it("tells about every save that failed or went through", async () => {
    const heard = vi.fn();
    const stop = onSaveOutcome(heard);
    mock.failures.set = QUOTA;
    await writeKeys({ written: 2 }).catch(() => undefined);
    mock.failures = {};
    await writeKeys({ written: 2 });
    stop();
    await writeKeys({ written: 3 });
    expect(heard.mock.calls).toEqual([[false], [true]]);
  });

  it("counts a page that has lost the extension as a failed save", async () => {
    const heard = vi.fn();
    const stop = onSaveOutcome(heard);
    uninstallChromeMock();
    await writeKeys({ written: 2 }).catch(() => undefined);
    stop();
    expect(heard.mock.calls).toEqual([[false]]);
  });
});
