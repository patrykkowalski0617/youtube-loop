import { defineConfig } from "vitest/config";

const DOM_TESTS = ["src/**/*.test.tsx", "src/**/use*.test.ts"];

export default defineConfig({
  test: {
    globals: true,
    pool: "vmThreads",
    testTimeout: 20_000,
    fsModuleCache: true,
    projects: [
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
          include: DOM_TESTS,
        },
      },
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: DOM_TESTS,
        },
      },
    ],
  },
});
