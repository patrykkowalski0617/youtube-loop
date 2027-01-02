import { useEffect, useState } from "react";

const PHASE_MS = { turning: 800, done: 1400 } as const;

type AnswerPhase = keyof typeof PHASE_MS | "waiting";

export function useAnswer(): [AnswerPhase, () => void] {
  const [phase, setPhase] = useState<AnswerPhase>("waiting");
  useEffect(() => {
    if (phase === "waiting") return;
    const timer = setTimeout(() => {
      setPhase(phase === "turning" ? "done" : "waiting");
    }, PHASE_MS[phase]);
    return () => {
      clearTimeout(timer);
    };
  }, [phase]);
  return [
    phase,
    () => {
      setPhase("turning");
    },
  ];
}
