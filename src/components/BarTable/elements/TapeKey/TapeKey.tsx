import { PERCENT } from "@/core";
import { usePlayerStore } from "@/hooks";
import { packRadius } from "../TapeDeck/helpers";

import { SmallReel } from "./elements/SmallReel";

export function TapeKey() {
  const wound = usePlayerStore(
    (s) => s.progress ?? (s.beatTask.kind === "working" ? s.beatTask.fraction : 0),
  );
  return (
    <>
      <span className="ytloop-tape-key-reels" aria-hidden="true">
        <SmallReel pack={packRadius(1 - wound)} />
        <SmallReel pack={packRadius(wound)} />
      </span>
      <span className="ytloop-tape-key-percent">{Math.round(wound * PERCENT)}%</span>
    </>
  );
}
