// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act } from "@testing-library/react";

import { setLanguage } from "@/i18n";
import { setPlayerState } from "@/player";
import { drawerState, setDrawerOpen, updateDrawer } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { removeDrawer, renderDrawer, showDrawerTab } from "@/testing/drawer";
import { flushAsync } from "@/testing/flush";

const tabs = (): (string | null)[] =>
  [...document.querySelectorAll("#ytloop-drawer-tabs button")].map((b) => b.textContent);

const body = (): HTMLElement | null => document.getElementById("ytloop-drawer-body");

const drawer = (): HTMLElement => {
  const node = document.getElementById("ytloop-drawer");
  if (!node) throw new Error("no drawer");
  return node;
};

const handle = (): HTMLElement => {
  const node = document.getElementById("ytloop-drawer-handle");
  if (!node) throw new Error("no handle");
  return node;
};

const selected = (): string | undefined =>
  document.querySelector("#ytloop-drawer-tabs .selected")?.textContent ?? undefined;

const pointerDown = (target: EventTarget): void => {
  act(() => {
    target.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  });
};

describe("Drawer", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    installChromeMock();
    setPlayerState({ videoId: null, tags: [] });
    renderDrawer();
  });

  afterEach(() => {
    removeDrawer();
    setLanguage("en");
    uninstallChromeMock();
  });

  it("mounts one drawer with one handle in StrictMode", () => {
    expect(document.querySelectorAll("#ytloop-drawer")).toHaveLength(1);
    expect(document.querySelectorAll("#ytloop-drawer-handle")).toHaveLength(1);
  });

  it("offers the saved videos, the statistics and the settings, in that order", () => {
    expect(tabs()).toEqual(["Saved videos", "Statistics", "Settings"]);
  });

  it("opens on the saved videos", async () => {
    act(() => {
      setDrawerOpen(true);
    });
    await flushAsync();
    expect(drawer().classList.contains("open")).toBe(true);
    expect(selected()).toBe("Saved videos");
    expect(document.getElementById("ytloop-drawer-list")).not.toBeNull();
  });

  it("swaps the body when another tab is picked", async () => {
    showDrawerTab("saved");
    act(() => {
      [...document.querySelectorAll<HTMLElement>("#ytloop-drawer-tabs button")][2]?.click();
    });
    await flushAsync();
    expect(selected()).toBe("Settings");
    expect(body()?.querySelector(".ytloop-setting-row")).not.toBeNull();
    expect(document.getElementById("ytloop-drawer-list")).toBeNull();
  });

  it("renders no tab until the drawer is first opened, then keeps it through closing", () => {
    act(() => {
      updateDrawer({ tab: "settings" });
    });
    expect(body()?.childElementCount).toBe(0);
    showDrawerTab("settings");
    act(() => {
      setDrawerOpen(false);
    });
    expect(body()?.childElementCount).toBeGreaterThan(0);
  });

  it("opens and closes on the handle", () => {
    act(() => {
      handle().click();
    });
    expect(drawerState().open).toBe(true);
    act(() => {
      handle().click();
    });
    expect(drawerState().open).toBe(false);
  });

  it("closes on the close button and on a click outside itself", () => {
    showDrawerTab("saved");
    act(() => {
      drawer().querySelector<HTMLElement>(".ytloop-icon-btn")?.click();
    });
    expect(drawerState().open).toBe(false);
    expect(drawer().classList.contains("open")).toBe(false);

    showDrawerTab("saved");
    pointerDown(document);
    expect(drawerState().open).toBe(false);
  });

  it("stays open when the click lands inside it or on the handle", () => {
    showDrawerTab("saved");
    pointerDown(drawer());
    pointerDown(handle());
    expect(drawerState().open).toBe(true);
  });

  it("follows the language", () => {
    act(() => {
      setLanguage("pl");
    });
    expect(drawer().lang).toBe("pl");
    expect(tabs()).not.toEqual(["Saved videos", "Statistics", "Settings"]);
  });

  it("re-renders the open tab in the new language", async () => {
    showDrawerTab("settings");
    await flushAsync();
    const english = body()?.textContent;
    act(() => {
      setLanguage("pl");
    });
    await flushAsync();
    expect(body()?.textContent).not.toBe(english);
  });

  it("shuts the language list when the drawer closes", () => {
    showDrawerTab("settings");
    act(() => {
      document.querySelector<HTMLElement>(".ytloop-setting-row")?.click();
    });
    expect(document.querySelector<HTMLElement>(".ytloop-lang-menu")?.hidden).toBe(false);
    act(() => {
      setDrawerOpen(false);
    });
    expect(document.querySelector<HTMLElement>(".ytloop-lang-menu")?.hidden).toBe(true);
  });

  it("takes the handle and the drawer away when unmounted", () => {
    removeDrawer();
    expect(document.getElementById("ytloop-drawer")).toBeNull();
    expect(document.getElementById("ytloop-drawer-handle")).toBeNull();
  });
});
