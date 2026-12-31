import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { getPianoKeys } from "./helpers";
import { DEFAULT_FIRST_NOTE_ID, DEFAULT_NUMBER_OF_KEYS } from "./constants";
import { Piano } from "./Piano";
import type { PianoState } from "./types";

const counts = vi.hoisted(() => ({ labels: 0 }));

vi.mock("#components/ui/NoteLabel", async (original) => {
  const actual = await original<typeof import("#components/ui/NoteLabel")>();
  return {
    ...actual,
    NoteLabel: (props: Parameters<typeof actual.NoteLabel>[0]) => {
      counts.labels += 1;
      return actual.NoteLabel(props);
    },
  };
});

const STATE: PianoState = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

const keysOf = (state: PianoState) =>
  getPianoKeys({
    state,
    firstNoteId: DEFAULT_FIRST_NOTE_ID,
    numberOfKeys: DEFAULT_NUMBER_OF_KEYS,
    showIntervals: false,
    showCandidates: false,
  });

const redrawnBy = (change: () => void) => {
  counts.labels = 0;
  change();
  return counts.labels;
};

describe("Piano redraws", { timeout: 30_000 }, () => {
  it("draws nothing again for an equal state", () => {
    const view = render(<Piano state={STATE} />);

    expect(
      redrawnBy(() => view.rerender(<Piano state={{ ...STATE }} />)),
    ).toBe(0);
  });

  it("draws again only the keys whose picture changed", () => {
    const next: PianoState = { ...STATE, guitarShapeDataKey: "major_pent" };
    const before = keysOf(STATE);
    const changed = keysOf(next).filter(
      (key, index) =>
        key.label !== null &&
        JSON.stringify(key) !== JSON.stringify(before[index]),
    );
    const view = render(<Piano state={STATE} />);

    const redrawn = redrawnBy(() => view.rerender(<Piano state={next} />));

    expect(changed.length).toBeGreaterThan(0);
    expect(redrawn).toBe(changed.length);
  });
});
