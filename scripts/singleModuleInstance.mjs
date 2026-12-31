import path from "node:path";

const QUERY = /\?.*$/;

const fileOf = (id) => path.resolve(id.replace(QUERY, "")).toLowerCase();

export function duplicatedModules(ids) {
  const byFile = new Map();
  for (const id of ids) {
    if (id.startsWith("\0") || !path.isAbsolute(id) || QUERY.test(id)) continue;
    const file = fileOf(id);
    byFile.set(file, [...(byFile.get(file) ?? []), id]);
  }
  return [...byFile.values()].filter((copies) => copies.length > 1);
}

export function singleModuleInstance() {
  return {
    name: "single-module-instance",
    generateBundle(_, bundle) {
      const duplicated = Object.values(bundle)
        .filter((output) => output.type === "chunk")
        .flatMap((chunk) => duplicatedModules(chunk.moduleIds));
      if (duplicated.length) {
        this.error(`Modules bundled twice:\n${duplicated.map((c) => c.join("\n  ")).join("\n")}`);
      }
    },
  };
}
