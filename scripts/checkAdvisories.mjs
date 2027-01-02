import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const NEVER_SHIPPED = ["@grpc/grpc-js", "css-what", "domutils", "undici"];
const OUTPUT_LIMIT_BYTES = 64 * 1024 * 1024;

const ownAdvisories = ({ via }) => via.filter((cause) => typeof cause === "object");

export function judgeAdvisories(vulnerabilities, accepted) {
  const affected = Object.entries(vulnerabilities).filter(
    ([, details]) => ownAdvisories(details).length,
  );
  const names = affected.map(([name]) => name);
  return {
    open: affected
      .filter(([name]) => !accepted.includes(name))
      .flatMap(([name, details]) =>
        ownAdvisories(details).map(
          ({ severity, title, url }) => `${name} (${severity}) ${title} ${url}`,
        ),
      ),
    settled: accepted.filter((name) => !names.includes(name)),
  };
}

function check() {
  const { stdout } = spawnSync("npm audit --json", {
    shell: true,
    encoding: "utf8",
    maxBuffer: OUTPUT_LIMIT_BYTES,
  });
  const { vulnerabilities, message } = JSON.parse(stdout);
  if (!vulnerabilities) throw new Error(`npm audit gave no answer: ${message}`);
  const { open, settled } = judgeAdvisories(vulnerabilities, NEVER_SHIPPED);
  for (const advisory of open) console.error(advisory);
  for (const name of settled)
    console.error(`${name} has no advisory any more, take it off the list`);
  if (open.length || settled.length) process.exit(1);
  console.log("No open advisories");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) check();
