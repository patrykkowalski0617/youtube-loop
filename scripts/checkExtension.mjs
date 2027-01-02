import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { startChrome } from "./extension/chrome.mjs";

const DIST = "dist";
const WATCH_PAGE = new URL("extension/watchPage.html", import.meta.url);
const ADDRESS = "https://www.youtube.com/watch?v=check";
const HTTP_OK = 200;
const HTTP_NOT_FOUND = 404;
const LOOK_EVERY_MS = 200;
const SETTLE_MS = 500;
const PATIENCE_MS = 20_000;
const ROOT = 'document.querySelector("#ytloop-root")?.shadowRoot';
const EXPAND = `${ROOT}?.querySelector("#ytloop-expand")`;
const TASKS = `[...(${ROOT}?.querySelectorAll("[data-task]") ?? [])]`;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function complaintIn({ method, params }) {
  if (method === "Runtime.exceptionThrown") {
    const { exception, text } = params.exceptionDetails;
    return exception?.description ?? text;
  }
  if (method === "Runtime.consoleAPICalled" && params.type === "error")
    return params.args.map(({ value, description }) => value ?? description).join(" ");
  return null;
}

async function check() {
  const complaints = [];
  const chrome = startChrome((event) => {
    if (event.method === "Fetch.requestPaused") answer(event);
    const complaint = complaintIn(event);
    if (complaint) complaints.push(complaint);
  });

  const answer = ({ params: { requestId, request }, sessionId }) => {
    const isPage = request.url === ADDRESS;
    void chrome.send(
      "Fetch.fulfillRequest",
      {
        requestId,
        responseCode: isPage ? HTTP_OK : HTTP_NOT_FOUND,
        responseHeaders: [{ name: "content-type", value: "text/html" }],
        body: isPage ? readFileSync(WATCH_PAGE).toString("base64") : "",
      },
      sessionId,
    );
  };

  try {
    await chrome.send("Extensions.loadUnpacked", { path: resolve(DIST) });
    const { targetId } = await chrome.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await chrome.send("Target.attachToTarget", { targetId, flatten: true });
    const evaluate = async (expression) => {
      const { result } = await chrome.send(
        "Runtime.evaluate",
        { expression, returnByValue: true },
        sessionId,
      );
      return result.value;
    };
    await chrome.send("Runtime.enable", {}, sessionId);
    await chrome.send("Fetch.enable", { patterns: [{ urlPattern: "http*" }] }, sessionId);
    await chrome.send("Page.navigate", { url: ADDRESS }, sessionId);

    const giveUpAt = Date.now() + PATIENCE_MS;
    while (!(await evaluate(`${TASKS}.length`)) && Date.now() < giveUpAt) {
      await evaluate(`${EXPAND}?.click()`);
      await pause(LOOK_EVERY_MS);
    }

    const ids = (await evaluate(`${TASKS}.map((key) => key.dataset.task)`)) ?? [];
    if (!ids.length) complaints.push("The taskbar never appeared on the page");
    for (const id of [...ids, ...ids]) {
      await evaluate(`${TASKS}.find((key) => key.dataset.task === "${id}").click()`);
      await pause(SETTLE_MS);
    }
    for (const complaint of new Set(complaints)) console.error(complaint);
    if (complaints.length) process.exitCode = 1;
    else console.log(`The extension runs in Chrome: ${ids.join(", ")}`);
  } finally {
    await chrome.stop();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await check();
