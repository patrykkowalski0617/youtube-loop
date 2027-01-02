import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PLACES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const END_OF_MESSAGE = "\0";
const REMOVAL = { recursive: true, force: true, maxRetries: 10, retryDelay: 200 };

const ARGUMENTS = [
  "--headless=new",
  "--remote-debugging-pipe",
  "--enable-unsafe-extension-debugging",
  "--window-size=1440,900",
  "--no-first-run",
  "--mute-audio",
  "about:blank",
];

export function messagesIn(text) {
  const parts = text.split(END_OF_MESSAGE);
  const rest = parts.pop();
  return { messages: parts.map((part) => JSON.parse(part)), rest };
}

export function startChrome(onEvent) {
  const program = PLACES.find((place) => place && existsSync(place));
  if (!program) throw new Error("Chrome was not found, set CHROME_PATH to where it is");
  const profile = mkdtempSync(join(tmpdir(), "youtube-loop-"));
  const child = spawn(program, [`--user-data-dir=${profile}`, ...ARGUMENTS], {
    stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"],
  });
  const [, , , toChrome, fromChrome] = child.stdio;
  const waiting = new Map();
  let lastId = 0;
  let unread = "";

  fromChrome.setEncoding("utf8");
  fromChrome.on("data", (data) => {
    const { messages, rest } = messagesIn(unread + data);
    unread = rest;
    for (const message of messages) {
      const answer = waiting.get(message.id);
      waiting.delete(message.id);
      if (answer) answer(message);
      else if (message.method) onEvent(message);
    }
  });

  return {
    send: (method, params = {}, sessionId = undefined) =>
      new Promise((resolve, reject) => {
        const id = ++lastId;
        waiting.set(id, ({ result, error }) => {
          if (error) reject(new Error(`${method}: ${error.message}`));
          else resolve(result);
        });
        toChrome.write(JSON.stringify({ id, method, params, sessionId }) + END_OF_MESSAGE);
      }),
    stop: () =>
      new Promise((resolve) => {
        child.once("exit", () => {
          rmSync(profile, REMOVAL);
          resolve();
        });
        child.kill();
      }),
  };
}
