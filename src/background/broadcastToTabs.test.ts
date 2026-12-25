import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SYNC_MESSAGE } from "../sync";

import { broadcastToTabs } from "./broadcastToTabs";

const UNREACHABLE_TAB = 2;
const MESSAGE = { type: SYNC_MESSAGE.pulled };

let sent: number[];

describe("broadcastToTabs", () => {
  beforeEach(() => {
    sent = [];
    vi.stubGlobal("chrome", {
      tabs: {
        query: () => Promise.resolve([{ id: 1 }, {}, { id: UNREACHABLE_TAB }, { id: 3 }]),
        sendMessage: (id: number) => {
          sent.push(id);
          return id === UNREACHABLE_TAB
            ? Promise.reject(new Error("Receiving end does not exist."))
            : Promise.resolve();
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the message to every tab that has an id", async () => {
    await broadcastToTabs(MESSAGE);
    expect(sent).toEqual([1, UNREACHABLE_TAB, 3]);
  });

  it("goes on past a tab without the content script", async () => {
    await expect(broadcastToTabs(MESSAGE)).resolves.toBeUndefined();
    await Promise.resolve();
    expect(sent).toContain(3);
  });
});
