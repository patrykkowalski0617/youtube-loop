import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

const TEST = /\.test\.tsx?$/;

export const SOURCE_ROOTS = ["src", "packages/instrument/src"];

export const filesUnder = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path.split(sep).join("/")];
  });

export const isTest = (path) => TEST.test(path);

export const isCode = (path) => /\.tsx?$/.test(path) && !path.endsWith(".d.ts") && !isTest(path);

export const textOf = (path) => readFileSync(path, "utf8");
