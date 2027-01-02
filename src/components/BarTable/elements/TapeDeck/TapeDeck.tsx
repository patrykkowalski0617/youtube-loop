import { type CSSProperties } from "react";

import { joinClasses, PERCENT } from "@/core";
import { usePlayerStore } from "@/hooks";
import { type TapePhase } from "../../hooks";

import { DeckPanel } from "./elements/DeckPanel";
import { HeadBlock } from "./elements/HeadBlock";
import { NeonSign } from "./elements/NeonSign";
import { TapeCounter } from "./elements/TapeCounter";
import { TapeReel } from "./elements/TapeReel";
import { TapeRoller } from "./elements/TapeRoller";
import { FACE, FACE_BOX, packRadius, REELS, type Side, SIDES, tapeLine } from "./helpers";

const FACE_STYLE: CSSProperties = { aspectRatio: `${FACE.width} / ${FACE.height}` };

interface TapeDeckProps {
  fraction: number;
  phase: TapePhase;
  label: string;
  sign: string;
}

export function TapeDeck({ fraction, phase, label, sign }: TapeDeckProps) {
  const stopping = phase !== "running";
  const progress = usePlayerStore((s) => s.progress);
  const wound = fraction === 1 ? 1 : (progress ?? fraction);
  const packs: Record<Side, number> = {
    left: packRadius(1 - wound),
    right: packRadius(wound),
  };
  const percent = Math.round(wound * PERCENT);
  return (
    <div
      className={joinClasses(
        "ytloop-tape-deck",
        stopping && "is-stopping",
        phase === "leaving" && "is-leaving",
      )}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={PERCENT}
      aria-valuenow={percent}
    >
      <div className="ytloop-tape-face" style={FACE_STYLE} aria-hidden="true">
        <DeckPanel />
        <svg className="ytloop-tape-moving" viewBox={FACE_BOX}>
          {SIDES.map((side) => (
            <circle
              key={side}
              className="ytloop-tape-pack"
              cx={REELS[side].x}
              cy={REELS[side].y}
              r={packs[side]}
            />
          ))}
          <path className="ytloop-tape-line" d={tapeLine(packs.left, packs.right)} />
        </svg>
        {SIDES.map((side) => (
          <TapeReel key={side} side={side} pack={packs[side]} stopping={stopping} />
        ))}
        <HeadBlock />
        {SIDES.map((side) => (
          <TapeRoller key={side} side={side} stopping={stopping} />
        ))}
        <NeonSign text={sign} />
        <TapeCounter value={percent} stopping={stopping} />
      </div>
    </div>
  );
}
