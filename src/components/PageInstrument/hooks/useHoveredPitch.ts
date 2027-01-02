import { useEffect } from "react";

import { hoverPitch, usePitchStore } from "@/store";

const release = () => {
  hoverPitch(null);
};

export function useHoveredPitch(): string | null {
  useEffect(() => release, []);
  return usePitchStore((s) => s.noteId);
}
