// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { setLanguage } from "@/i18n";
import { notePageChanged } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { normalizedTree } from "@/testing/domTree";
import { PLAYER_BUTTON_ID, unmountPanel } from "@/ui";

import { PlayerButton } from "./PlayerButton";

const golden = (name: string): string => `../../testing/golden/${name}.tree`;

const controls = (): HTMLElement => {
  const node = document.querySelector<HTMLElement>(".ytp-right-controls");
  if (!node) throw new Error("no controls");
  return node;
};

const button = (): HTMLElement => {
  const node = document.getElementById(PLAYER_BUTTON_ID);
  if (!node) throw new Error("no player button");
  return node;
};

function mountControls(): void {
  document.body.innerHTML =
    '<div id="movie_player"><div class="ytp-right-controls"><button class="ytp-settings-button"></button></div></div>';
}

function renderButton(): void {
  render(
    <StrictMode>
      <PlayerButton />
    </StrictMode>,
  );
}

describe("PlayerButton", () => {
  beforeEach(() => {
    installChromeMock();
    mountControls();
  });

  afterEach(() => {
    cleanup();
    unmountPanel();
    setLanguage("en");
    uninstallChromeMock();
  });

  it("matches the old button with the panel closed", async () => {
    renderButton();
    await expect(normalizedTree(button())).toMatchFileSnapshot(golden("playerButtonClosed"));
  });

  it("opens the panel and marks itself, as the old button did", async () => {
    renderButton();
    act(() => {
      button().click();
    });
    await expect(normalizedTree(button())).toMatchFileSnapshot(golden("playerButtonOpen"));
    expect(document.getElementById("ytloop-panel")?.hidden).toBe(false);
  });

  it("sits first among the controls, once, in StrictMode", () => {
    renderButton();
    expect(controls().firstElementChild?.querySelector(`#${PLAYER_BUTTON_ID}`)).not.toBeNull();
    expect(document.querySelectorAll(`#${PLAYER_BUTTON_ID}`)).toHaveLength(1);
  });

  it("comes back when YouTube rebuilds its controls", () => {
    renderButton();
    act(() => {
      mountControls();
      notePageChanged();
    });
    expect(controls().querySelector(`#${PLAYER_BUTTON_ID}`)).not.toBeNull();
  });

  it("follows the language", () => {
    renderButton();
    const english = button().title;
    act(() => {
      setLanguage("pl");
    });
    expect(button().title).not.toBe(english);
  });

  it("leaves nothing behind when unmounted", () => {
    renderButton();
    cleanup();
    expect(controls().querySelector(".ytloop-slot")).toBeNull();
  });
});
