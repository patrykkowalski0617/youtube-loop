import surfaceCss from "../../styles/surface.css?inline";

const SHADOW_MODE = "open";

export interface Surface {
  host: HTMLElement;
  container: HTMLElement;
}

export function createSurface(hostId: string, containerId: string): Surface {
  const host = document.createElement("div");
  host.id = hostId;
  const root = host.attachShadow({ mode: SHADOW_MODE });
  const style = document.createElement("style");
  style.textContent = surfaceCss;
  const container = document.createElement("div");
  container.id = containerId;
  root.append(style, container);
  return { host, container };
}
