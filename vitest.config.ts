import { loadEnv } from "vite";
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

const EXAMPLE_MODE = "example";
const STAND_IN = "stand-in";

const standInConfig = Object.fromEntries(
  Object.keys(loadEnv(EXAMPLE_MODE, PROJECT_ROOT, "VITE_")).map((name) => [name, STAND_IN]),
);

export default defineConfig({
  root: PROJECT_ROOT,
  resolve: { alias: SOURCE_ALIAS, dedupe: SHARED_DEPENDENCIES },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    env: standInConfig,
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
