import { spawnSync } from "node:child_process";

const KNIP_ARGS = ["knip", "--production", "--tags=-public"];

const result = spawnSync("npx", KNIP_ARGS, {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, KNIP_DISABLE_RAW_TRANSFER: "1" },
});

process.exit(result.status ?? 1);
