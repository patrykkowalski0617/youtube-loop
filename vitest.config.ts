import { defineConfig } from "vitest/config";

import { PROJECT_ROOT, SHARED_DEPENDENCIES, SOURCE_ALIAS } from "./vite.config.ts";

const LEAST_LINES_COVERED = {
  App: 100,
  audio: 98,
  background: 100,
  components: 96,
  core: 99,
  hooks: 100,
  i18n: 68,
  player: 98,
  shortcuts: 100,
  storage: 100,
  store: 99,
  sync: 100,
  youtube: 70,
};

export default defineConfig({
  root: PROJECT_ROOT,
  resolve: { alias: SOURCE_ALIAS, dedupe: SHARED_DEPENDENCIES },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    environment: "node",
    pool: "vmThreads",
    testTimeout: 20_000,
    fsModuleCache: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/index.ts", "src/**/*.test.{ts,tsx}", "src/content/**", "src/testing/**"],
      thresholds: Object.fromEntries(
        Object.entries(LEAST_LINES_COVERED).map(([folder, lines]) => [
          `src/${folder}/**`,
          { lines },
        ]),
      ),
    },
  },
});
