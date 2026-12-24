import { type RefObject, useEffect } from "react";

import { subscribe } from "@/player";
import { closeNoteEditors, syncFragmentList, unwireFragmentList, wireFragmentList } from "@/ui";

export function useFragmentListBridge(ref: RefObject<HTMLElement | null>, language: string): void {
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    wireFragmentList(panel);
    syncFragmentList(panel);
    const stop = subscribe((kind) => {
      if (kind === "settings" || kind === "fragments") syncFragmentList(panel);
    });
    return () => {
      stop();
      unwireFragmentList();
      closeNoteEditors();
    };
  }, [ref, language]);
}
