import { useEffect, useState } from "react";

import { type BeatTask, type HearingStage } from "@/player";

export type TapePhase = "running" | "stopping" | "leaving";

const PHASE_MS = { stopping: 1900, leaving: 800 } as const;

export interface TapeRun {
  stage: HearingStage;
  fraction: number;
  phase: TapePhase;
}

export function useTapeRun(task: BeatTask): TapeRun | null {
  const [seen, setSeen] = useState<BeatTask | null>(null);
  const [run, setRun] = useState<TapeRun | null>(null);
  if (seen !== task) {
    setSeen(task);
    if (task.kind === "working")
      setRun({ stage: task.stage, fraction: task.fraction, phase: "running" });
    else if (run?.phase === "running")
      setRun(
        task.kind === "idle"
          ? { stage: run.stage, fraction: 1, phase: "stopping" }
          : { ...run, phase: "leaving" },
      );
  }
  const phase = run?.phase ?? "running";
  useEffect(() => {
    if (phase === "running") return;
    const timer = setTimeout(() => {
      setRun((now) => (now?.phase === "stopping" ? { ...now, phase: "leaving" } : null));
    }, PHASE_MS[phase]);
    return () => {
      clearTimeout(timer);
    };
  }, [phase]);
  return run;
}
