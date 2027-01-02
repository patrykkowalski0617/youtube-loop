import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { type ChromeMock, installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { setTail } from "./actions";
import { watchSaves } from "./saving";
import { playerState } from "./store";

let mock: ChromeMock;

beforeEach(() => {
  mock = installChromeMock();
});

afterEach(uninstallChromeMock);

describe("watchSaves", () => {
  it("knows that the last change was not saved, until one is", async () => {
    watchSaves();
    mock.failures.set = "full";
    setTail(1);
    await flushAsync();
    expect(playerState().saveFailed).toBe(true);
    mock.failures = {};
    setTail(2);
    await flushAsync();
    expect(playerState().saveFailed).toBe(false);
  });
});
