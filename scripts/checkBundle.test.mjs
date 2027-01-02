import { describe, expect, it } from "vitest";

import { reachableFrom } from "./checkBundle.mjs";

describe("reachableFrom", () => {
  const files = {
    "assets/loader.js": 'import(chrome.runtime.getURL("assets/index.js"))',
    "assets/index.js": 'import{a}from"./shared.js";const b=()=>import("./late.js");',
    "assets/shared.js": 'import"./index.js";',
    "assets/late.js": "",
    "assets/worker.js": "firestore",
  };
  const read = (file) => files[file] ?? null;

  it("follows static and dynamic imports and stops at cycles", () => {
    expect(reachableFrom(["assets/loader.js"], read).sort()).toEqual([
      "assets/index.js",
      "assets/late.js",
      "assets/loader.js",
      "assets/shared.js",
    ]);
  });
});
