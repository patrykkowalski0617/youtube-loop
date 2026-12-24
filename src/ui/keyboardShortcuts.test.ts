// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, emptyHistory } from "../core";
import { playerState, runtime, setPlayerState } from "../player";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { listenForShortcuts } from "./keyboardShortcuts";

const WATCH_URL = "/watch?v=video";
const OTHER_URL = "/results?search_query=loop";
const PLAYHEAD = 42;
const LOOP_START = 5;

interface Probe {
  sawKeydown: boolean;
  sawKeyup: boolean;
}

const probe: Probe = { sawKeydown: false, sawKeyup: false };

function press(target: EventTarget, init: KeyboardEventInit): KeyboardEvent {
  const down = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(down);
  target.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, cancelable: true, ...init }));
  return down;
}

const fakeVideo = (): HTMLVideoElement =>
  ({
    currentTime: PLAYHEAD,
    paused: true,
    playbackRate: 1,
    play: () => Promise.resolve(),
    pause: () => undefined,
  }) as unknown as HTMLVideoElement;

describe("keyboard shortcuts", () => {
  beforeAll(() => {
    listenForShortcuts();
    document.addEventListener("keydown", () => {
      probe.sawKeydown = true;
    });
    document.addEventListener("keyup", () => {
      probe.sawKeyup = true;
    });
  });

  beforeEach(() => {
    installChromeMock();
    history.pushState(null, "", WATCH_URL);
    document.body.innerHTML = '<input id="text"><input id="toggle" type="checkbox">';
    setPlayerState({
      settings: { ...defaultVideoSettings(), enabled: true, start: LOOP_START },
      fragmentHistory: emptyHistory(),
    });
    runtime.video = fakeVideo();
    probe.sawKeydown = false;
    probe.sawKeyup = false;
  });

  afterEach(() => {
    runtime.video = null;
    uninstallChromeMock();
  });

  it("runs the action and keeps both halves of the key press from YouTube", () => {
    const down = press(document.body, { code: "KeyR" });
    expect(playerState().settings.enabled).toBe(false);
    expect(down.defaultPrevented).toBe(true);
    expect(probe.sawKeydown).toBe(false);
    expect(probe.sawKeyup).toBe(false);
  });

  it("sets the loop marks from the playhead", () => {
    press(document.body, { code: "BracketLeft" });
    expect(playerState().settings.start).toBe(PLAYHEAD);
  });

  it("still answers when focus was left on a checkbox", () => {
    const toggle = document.getElementById("toggle") as HTMLInputElement;
    toggle.focus();
    const down = press(toggle, { code: "Space" });
    expect(down.defaultPrevented).toBe(true);
    expect(runtime.desiredPlayState).toBe("play");
  });

  it("stands down while the viewer types", () => {
    const text = document.getElementById("text") as HTMLInputElement;
    text.focus();
    const down = press(text, { code: "KeyR" });
    expect(playerState().settings.enabled).toBe(true);
    expect(down.defaultPrevented).toBe(false);
    expect(probe.sawKeydown).toBe(true);
  });

  it("acts once for a held key", () => {
    press(document.body, { code: "KeyR" });
    press(document.body, { code: "KeyR", repeat: true });
    expect(playerState().settings.enabled).toBe(false);
  });

  it("does nothing away from a watch page", () => {
    history.pushState(null, "", OTHER_URL);
    const down = press(document.body, { code: "KeyR" });
    expect(playerState().settings.enabled).toBe(true);
    expect(down.defaultPrevented).toBe(false);
  });

  it("passes keys it does not own through to YouTube", () => {
    const down = press(document.body, { code: "KeyK" });
    expect(down.defaultPrevented).toBe(false);
    expect(probe.sawKeyup).toBe(true);
  });
});
