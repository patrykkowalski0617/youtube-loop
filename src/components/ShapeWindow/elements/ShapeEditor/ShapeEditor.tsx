import { ShapePicker } from "@patryk/instrument/dial";

import { PackageSurface } from "@/components/PackageSurface";
import { chordKeyOf, musicKeyOf, selectedShapeOf } from "@/components/PackageSurface";
import { type FretboardState } from "@/core";
import { useLanguage } from "@/hooks";
import { setPointState } from "@/player";

export function ShapeEditor({ pointId, state }: { pointId: string; state: FretboardState }) {
  const language = useLanguage();
  return (
    <PackageSurface>
      <ShapePicker
        musicKey={musicKeyOf(state.musicKey)}
        baseChordKey={chordKeyOf(state.baseChordKey)}
        selected={selectedShapeOf(state)}
        language={language}
        surface={false}
        showTitle={false}
        onShapePick={({ shapeKey, offset }) => {
          setPointState(pointId, { ...state, shape: { shapeKey, offset } });
        }}
      />
    </PackageSurface>
  );
}
