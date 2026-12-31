import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

import { noComments } from "./scripts/eslint/noComments.js";

const COMPONENT_MAX_LINES = 150;

export default tseslint.config(
  { ignores: ["dist/", "release/", "coverage/", "node_modules/", "docs/fixtures/", "packages/"] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  reactHooks.configs.flat["recommended-latest"],
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      globals: { ...globals.browser, chrome: "readonly" },
    },
    plugins: {
      "simple-import-sort": simpleImportSort,
      local: { rules: { "no-comments": noComments } },
    },
    rules: {
      "simple-import-sort/imports": [
        "error",
        {
          groups: [
            ["^node:", "^vite", "^vitest"],
            ["^react$", "^react/", "^react-dom"],
            [String.raw`^@?\w`],
            ["^@/", "^src/", String.raw`^\.\./`],
            [String.raw`^\./`],
          ],
        },
      ],
      "simple-import-sort/exports": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportDefaultDeclaration",
          message: "Named exports only.",
        },
      ],
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["../../../*"], message: "Use the @/ alias past two levels up." }] },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-non-null-assertion": "error",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: { "local/no-comments": "error" },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["src/**/*.test.tsx"],
    rules: {
      "max-lines": [
        "error",
        { max: COMPONENT_MAX_LINES, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["vite.config.ts", "vitest.config.ts", "eslint.config.js", "knip.config.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["eslint.config.js", "scripts/**/*.{js,mjs}"],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      ...tseslint.configs.disableTypeChecked.languageOptions,
      globals: { ...globals.node },
    },
  },
  prettier,
);
