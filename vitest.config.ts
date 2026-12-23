import { defineConfig } from "vitest/config";

import { SOURCE_ALIAS } from "./vite.config.ts";

export default defineConfig({
  resolve: { alias: SOURCE_ALIAS },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/index.ts", "src/**/*.test.{ts,tsx}", "src/content/**", "src/testing/**"],
    },
  },
});
