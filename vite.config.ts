import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import zipPack from "vite-plugin-zip-pack";

import { crx } from "@crxjs/vite-plugin";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";

import manifest from "./manifest.json" with { type: "json" };
import { singleModuleInstance } from "./scripts/singleModuleInstance.mjs";

const RELEASE_DIR = "release";
const DEV_PORT = 5190;

export const SHARED_DEPENDENCIES = ["react", "react-dom", "styled-components", "zustand"];

export const SOURCE_ALIAS = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

export default defineConfig({
  resolve: { alias: SOURCE_ALIAS, dedupe: SHARED_DEPENDENCIES },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    crx({ manifest }),
    singleModuleInstance(),
    zipPack({
      inDir: "dist",
      outDir: RELEASE_DIR,
      outFileName: `youtube-loop-${manifest.version}.zip`,
    }),
  ],
  server: {
    port: DEV_PORT,
    strictPort: true,
    cors: { origin: /^chrome-extension:\/\// },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  },
});
