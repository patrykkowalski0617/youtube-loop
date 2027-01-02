import { afterEach, beforeEach, expect, it } from "vitest";

import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { extensionUrl } from "./extensionUrl";

beforeEach(() => {
  installChromeMock();
});
afterEach(uninstallChromeMock);

it("gives the address of a file shipped with the extension", () => {
  expect(new URL(extensionUrl("assets/wood.webp")).protocol).toBe("chrome-extension:");
  expect(extensionUrl("assets/wood.webp")).toMatch(/assets\/wood\.webp$/);
});
