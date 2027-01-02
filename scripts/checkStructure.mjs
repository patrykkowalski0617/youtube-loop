import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, sep } from "node:path";

const APP = "src";
const PACKAGE = join("packages", "instrument", "src");
const ROOTS = [APP, PACKAGE];
const COMPONENTS = join(APP, "components");
const STORE = join(APP, "store");
const COMPONENT_ROOTS = ROOTS.map((root) => join(root, "components"));
const GROUP_FOLDERS = new Set(COMPONENT_ROOTS.flatMap((root) => [root, join(root, "ui")]));
const DATA_TABLES = join(PACKAGE, "data");
const COMPANION_FOLDERS = new Set(["elements", "hooks", "helpers"]);
const SHARED_PARTS = [
  {
    owner: join(COMPONENTS, "WindowHead"),
    parts: /\b(?:CLOSE_SVG|MINIMIZE_SVG|ytloop-(?:brand|minimize))(?![\w-])/,
    definedIn: join(COMPONENTS, "ui", "icons.ts"),
  },
];
const PASCAL = /^[A-Z][A-Za-z0-9]*$/;
const CAMEL = /^[a-z][A-Za-z0-9]*$/;
const HOOK = /^use[A-Z][A-Za-z0-9]*$/;
const TABLE = /^[A-Z][A-Z0-9_]*$/;

const problems = [];
const report = (path, message) => problems.push(`${relative(".", path)}: ${message}`);

const stemOf = (file) => basename(file).split(".")[0];

const isTest = (file) => /\.test\.tsx?$/.test(file);
const isComponentFile = (file) => file.endsWith(".tsx") && !isTest(file);
const isInside = (folder, path) => path === folder || path.startsWith(folder + sep);
const insideComponents = (path) => COMPONENT_ROOTS.some((root) => isInside(root, path));
const isLogicName = (path, stem) =>
  CAMEL.test(stem) || PASCAL.test(stem) || (isInside(DATA_TABLES, path) && TABLE.test(stem));

function checkName(path, isDirectory) {
  const name = basename(path);
  if (name.includes("-")) report(path, "kebab-case name");
  if (isDirectory) return;
  const stem = stemOf(name);
  if (name.endsWith(".tsx") && !PASCAL.test(stem) && !isTest(name))
    report(path, "a component file is PascalCase");
  if (name.endsWith(".ts") && !name.endsWith(".d.ts") && !isLogicName(path, stem))
    report(path, "a logic file is camelCase");
}

function checkHookPlacement(path) {
  const stem = stemOf(basename(path));
  if (!HOOK.test(stem) || extname(path) === ".css") return;
  const inHooks = path.split(sep).includes("hooks");
  const isStore = path.startsWith(STORE + sep) && basename(dirname(path)) === stem;
  if (!inHooks && !isStore) report(path, "a hook lives in a hooks/ folder");
}

function checkCompanionContent(path) {
  const parent = basename(dirname(path));
  if ((parent === "hooks" || parent === "helpers") && isComponentFile(path))
    report(path, `no component inside ${parent}/`);
}

function checkComponentFolder(dir, entries) {
  const files = entries.filter((e) => !statSync(join(dir, e)).isDirectory());
  const name = basename(dir);
  const components = files.filter(isComponentFile);
  if (name === "utils") report(dir, "components use helpers/, utils/ is global only");
  if (COMPANION_FOLDERS.has(name) || GROUP_FOLDERS.has(dir)) {
    if (GROUP_FOLDERS.has(dir) && components.length)
      report(dir, "no component files in a group folder");
    if (name === "elements") {
      for (const file of files.filter((f) => f.endsWith(".css")))
        if (!files.includes(`${stemOf(file)}.tsx`))
          report(join(dir, file), "a stylesheet is named after its component");
    }
    return;
  }
  if (components.length !== 1) report(dir, "exactly one component in a component folder root");
  for (const file of components)
    if (stemOf(file) !== name)
      report(join(dir, file), "a component file is named after its folder");
  if (!files.includes("index.ts")) report(dir, "a component folder has an index.ts barrel");
  for (const file of files.filter((f) => f.endsWith(".css")))
    if (stemOf(file) !== name) report(join(dir, file), "a stylesheet is named after its folder");
  if (!PASCAL.test(name)) report(dir, "a component folder is PascalCase");
  const parent = dirname(dir);
  if (!GROUP_FOLDERS.has(parent) && basename(parent) !== "elements")
    report(dir, "a child component folder lives under elements/");
}

function checkSharedParts(path) {
  if (isTest(path) || ![".ts", ".tsx", ".css"].includes(extname(path))) return;
  for (const { owner, parts, definedIn } of SHARED_PARTS) {
    if (path === definedIn || path.startsWith(owner + sep)) continue;
    const copied = readFileSync(path, "utf8").match(parts);
    if (copied) report(path, `${copied[0]} belongs to ${basename(owner)}, use that component`);
  }
}

function walk(dir) {
  const entries = readdirSync(dir);
  if (insideComponents(dir)) checkComponentFolder(dir, entries);
  for (const entry of entries) {
    const path = join(dir, entry);
    const isDirectory = statSync(path).isDirectory();
    checkName(path, isDirectory);
    if (isDirectory) {
      walk(path);
      continue;
    }
    checkHookPlacement(path);
    checkCompanionContent(path);
    checkSharedParts(path);
    if (isComponentFile(path) && !insideComponents(path) && !isInside(join(APP, "App"), path))
      report(path, "components live under src/components or src/App");
  }
}

ROOTS.forEach(walk);

if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}
