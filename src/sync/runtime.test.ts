import { afterEach, describe, expect, it } from "vitest";

import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { messaging } from "./runtime";

describe("messaging", () => {
  afterEach(uninstallChromeMock);

  it("is there only inside the extension", () => {
    expect(messaging()).toBeNull();
    installChromeMock();
    expect(messaging()).toBe(chrome.runtime);
  });
});
