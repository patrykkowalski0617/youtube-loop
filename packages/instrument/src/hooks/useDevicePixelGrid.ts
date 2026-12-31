import { useEffect } from "react";

const applyDevicePixel = (): void => {
  document.documentElement.style.setProperty(
    "--device-px",
    `${1 / window.devicePixelRatio}px`,
  );
};

export const useDevicePixelGrid = (): void => {
  useEffect(() => {
    let controller: AbortController | null = null;

    const watch = (): void => {
      controller?.abort();
      controller = new AbortController();
      window
        .matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
        .addEventListener(
          "change",
          () => {
            applyDevicePixel();
            watch();
          },
          { signal: controller.signal },
        );
    };

    applyDevicePixel();
    watch();

    return () => controller?.abort();
  }, []);
};
