import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

import { noComments } from "./scripts/eslint/noComments.js";

const MAX_LINES = 150;
const DEFAULT_EXPORT = {
  selector: "ExportDefaultDeclaration",
  message: "Named exports only.",
};
const YOUTUBE_SELECTOR = {
  selector: String.raw`Literal[value=/#movie_player|\bytp-|\bytd-|\.html5-/]`,
  message: "Only src/youtube knows YouTube's page.",
};
const PAGE_GLOBALS = ["document", "window", "navigator", "localStorage", "chrome"];

export default tseslint.config(
  { ignores: ["dist/", "release/", "coverage/", "node_modules/", "docs/fixtures/"] },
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
            ["^@/", "^src/", "^#", String.raw`^\.\./`],
            [String.raw`^\./`],
          ],
        },
      ],
      "simple-import-sort/exports": "error",
      "no-restricted-syntax": ["error", DEFAULT_EXPORT],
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
    files: ["src/**/*.{ts,tsx}", "packages/*/src/**/*.{ts,tsx}"],
    rules: { "local/no-comments": "error" },
  },
  {
    files: ["src/**/*.{ts,tsx}", "packages/*/src/**/*.{ts,tsx}"],
    ignores: [
      "**/*.test.{ts,tsx}",
      "src/testing/**",
      "src/i18n/{en,pl}.ts",
      "packages/instrument/src/data/**",
    ],
    rules: {
      "max-lines": ["error", { max: MAX_LINES, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}", "src/testing/**", "src/youtube/**"],
    rules: { "no-restricted-syntax": ["error", DEFAULT_EXPORT, YOUTUBE_SELECTOR] },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}", "src/{testing,extension,storage,sync,background}/**"],
    rules: {
      "no-restricted-globals": [
        "error",
        { name: "chrome", message: "chrome.* belongs to extension, storage, sync and background." },
      ],
    },
  },
  {
    files: ["src/core/**/*.ts"],
    ignores: ["src/**/*.test.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        ...PAGE_GLOBALS.map((name) => ({ name, message: "core is pure: pass it in." })),
      ],
    },
  },
  {
    files: ["**/vite.config.ts", "vitest.config.ts", "eslint.config.js", ".dependency-cruiser.js"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["eslint.config.js", ".dependency-cruiser.js", "scripts/**/*.{js,mjs}"],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      ...tseslint.configs.disableTypeChecked.languageOptions,
      globals: { ...globals.node },
    },
  },
  prettier,
);
