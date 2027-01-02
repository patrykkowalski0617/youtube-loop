import { defineConfig } from "vitest/config";

import { PROJECT_ROOT, SHARED_DEPENDENCIES, SOURCE_ALIAS } from "./vite.config.ts";

export default defineConfig({
  root: PROJECT_ROOT,
  resolve: { alias: SOURCE_ALIAS, dedupe: SHARED_DEPENDENCIES },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
    pool: "vmThreads",
    testTimeout: 20_000,
    fsModuleCache: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/index.ts", "src/**/*.test.{ts,tsx}", "src/content/**", "src/testing/**"],
    },
  },
});
