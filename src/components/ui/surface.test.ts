// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { createSurface } from "./surface";

const HOST_ID = "test-host";
const CONTAINER_ID = "test-container";

describe("createSurface", () => {
  it("puts the container in an open shadow root of the host, after its stylesheet", () => {
    const { host, container } = createSurface(HOST_ID, CONTAINER_ID);
    expect(host.id).toBe(HOST_ID);
    expect(host.shadowRoot?.mode).toBe("open");
    expect(container.id).toBe(CONTAINER_ID);
    expect(container.getRootNode()).toBe(host.shadowRoot);
    expect(host.shadowRoot?.firstElementChild?.tagName).toBe("STYLE");
    expect(host.shadowRoot?.lastElementChild).toBe(container);
  });

  it("keeps what is rendered in the container out of the page's own queries", () => {
    const { host, container } = createSurface(HOST_ID, CONTAINER_ID);
    document.body.append(host);
    container.append(Object.assign(document.createElement("p"), { id: "inside" }));
    expect(document.getElementById("inside")).toBeNull();
    expect(host.shadowRoot?.getElementById("inside")).not.toBeNull();
    host.remove();
  });
});
