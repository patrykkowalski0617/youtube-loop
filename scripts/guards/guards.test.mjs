import { afterEach, describe, expect, it, vi } from "vitest";

import { repeatedIn } from "./repeated.mjs";
import { reportFound } from "./report.mjs";
import { isTestOf, needsTest } from "./untested.mjs";
import { repeatedSelectorLists, unusedClasses, unusedStrings, unusedTokens } from "./unused.mjs";

describe("reportFound", () => {
  const exitCode = process.exitCode;

  afterEach(() => {
    process.exitCode = exitCode;
    vi.restoreAllMocks();
  });

  it("fails the check and names every problem once", () => {
    const error = vi.spyOn(console, "error").mockReturnValue(undefined);
    reportFound(["b", "a", "b"], "Mend it:");
    expect(error).toHaveBeenCalledWith("Mend it:\n  a\n  b");
    expect(process.exitCode).toBe(1);
  });

  it("is silent when nothing was found", () => {
    const error = vi.spyOn(console, "error").mockReturnValue(undefined);
    reportFound([], "Mend it:");
    expect(error).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(exitCode);
  });
});

describe("needsTest", () => {
  it("asks for a test of logic in the folders that hold it", () => {
    expect(needsTest("src/core/a.ts", "export const a = () => 1;")).toBe(true);
    expect(needsTest("src/components/X/helpers/a.ts", "export function a() {}")).toBe(true);
  });

  it("leaves constants, barrels and markup alone", () => {
    expect(needsTest("src/core/a.ts", "export const A = 1;")).toBe(false);
    expect(needsTest("src/core/index.ts", "export const a = () => 1;")).toBe(false);
    expect(needsTest("src/components/X/X.tsx", "export function X() {}")).toBe(false);
  });
});

describe("isTestOf", () => {
  it("knows a test by the name of the file it tests, whatever part of it it covers", () => {
    expect(isTestOf("src/core/a.ts", "a.test.ts")).toBe(true);
    expect(isTestOf("src/core/a.ts", "a.labels.test.ts")).toBe(true);
  });

  it("is not taken in by a longer name or by a file that is no test", () => {
    expect(isTestOf("src/core/a.ts", "ab.test.ts")).toBe(false);
    expect(isTestOf("src/core/a.ts", "a.css")).toBe(false);
  });
});

describe("repeatedIn", () => {
  const files = (one, two) => [
    { path: "one.ts", text: one },
    { path: "two.ts", text: two },
  ];

  it("finds the same declaration in two files, exported or wrapped differently", () => {
    const found = repeatedIn(files("export const A = [\n  1,\n];\n", "const A = [ 1,\n];\n"));
    expect(found).toEqual(["A: one.ts, two.ts"]);
  });

  it("accepts the same name with another value", () => {
    expect(repeatedIn(files("const A = 1;\n", "const A = 2;\n"))).toEqual([]);
  });
});

describe("unused", () => {
  it("finds a token nobody reads", () => {
    const tokens = ":root {\n  --a: 1px;\n  --b: var(--a);\n}";
    expect(unusedTokens(tokens, "")).toEqual(["--b"]);
    expect(unusedTokens(tokens, ".x { top: var(--b); }")).toEqual([]);
  });

  it("finds a class nobody sets, except YouTube's and those built from a stem", () => {
    const css = ".used, .gone, .ytp-button, .ytloop-role-root { top: 0 }";
    expect(unusedClasses(css, 'className="used" + `ytloop-role-${role}`')).toEqual(["gone"]);
  });

  it("finds a text nobody shows", () => {
    expect(unusedStrings('{\n  hello: "Hi",\n  bye: "Bye",\n}', "text.hello")).toEqual(["bye"]);
  });

  it("finds a list of selectors written twice, in any order, within one media query", () => {
    const list = ".a, .b, .c { top: 0 }";
    expect(repeatedSelectorLists(`${list} .c, .a, .b { left: 0 }`)).toEqual([".a"]);
    expect(repeatedSelectorLists(`${list} @media print { ${list} }`)).toEqual([]);
  });
});
