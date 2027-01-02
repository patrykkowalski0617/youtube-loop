// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act } from "@testing-library/react";

import { setLanguage } from "@/i18n";
import { setPlayerState } from "@/player";
import { drawerState, setDrawerOpen, toggleDrawerTab, updateDrawer } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { removeDrawer, renderDrawer, showDrawerTab } from "@/testing/drawer";
import { flushAsync } from "@/testing/flush";

const body = (): HTMLElement | null => document.getElementById("ytloop-drawer-body");

const drawer = (): HTMLElement => {
  const node = document.getElementById("ytloop-drawer");
  if (!node) throw new Error("no drawer");
  return node;
};

const title = (): string | null | undefined =>
  document.querySelector("#ytloop-drawer .ytloop-brand")?.textContent;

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

  it("mounts one drawer in StrictMode", () => {
    expect(document.querySelectorAll("#ytloop-drawer")).toHaveLength(1);
  });

  it("opens on the saved videos", async () => {
    act(() => {
      setDrawerOpen(true);
    });
    await flushAsync();
    expect(drawer().classList.contains("open")).toBe(true);
    expect(title()).toBe("Saved videos");
    expect(document.getElementById("ytloop-drawer-list")).not.toBeNull();
  });

  it("swaps the body and the title without closing when another view is asked for", async () => {
    act(() => {
      toggleDrawerTab("saved");
    });
    act(() => {
      toggleDrawerTab("settings");
    });
    await flushAsync();
    expect(drawer().classList.contains("open")).toBe(true);
    expect(title()).toBe("Settings");
    expect(body()?.querySelector(".ytloop-setting-row")).not.toBeNull();
    expect(document.getElementById("ytloop-drawer-list")).toBeNull();
  });

  it("closes when the view already on screen is asked for again", () => {
    act(() => {
      toggleDrawerTab("stats");
    });
    act(() => {
      toggleDrawerTab("stats");
    });
    expect(drawerState().open).toBe(false);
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

  it("closes on the close button and on a click outside itself", () => {
    showDrawerTab("saved");
    act(() => {
      drawer().querySelector<HTMLElement>(".ytloop-minimize")?.click();
    });
    expect(drawerState().open).toBe(false);
    expect(drawer().classList.contains("open")).toBe(false);

    showDrawerTab("saved");
    pointerDown(document);
    expect(drawerState().open).toBe(false);
  });

  it("stays open when the click lands inside it or on a view button", () => {
    const trigger = document.body.appendChild(document.createElement("button"));
    trigger.setAttribute("data-drawer-tab", "stats");
    showDrawerTab("saved");
    pointerDown(drawer());
    pointerDown(trigger);
    expect(drawerState().open).toBe(true);
  });

  it("follows the language", () => {
    act(() => {
      setLanguage("pl");
    });
    expect(drawer().lang).toBe("pl");
    showDrawerTab("saved");
    expect(title()).not.toBe("Saved videos");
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

  it("takes the drawer away when unmounted", () => {
    removeDrawer();
    expect(document.getElementById("ytloop-drawer")).toBeNull();
  });
});
