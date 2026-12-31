import { ShapePicker } from "@patryk/instrument/dial";

import { PackageSurface } from "@/components/PackageSurface";
import { chordKeyOf, musicKeyOf, selectedShapeOf, withShape } from "@/components/PackageSurface";
import { type FretboardState } from "@/core";
import { useLanguage } from "@/hooks";
import { setPointState } from "@/player";
import { closePicker, previewState } from "@/store";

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
          setPointState(pointId, withShape(state, shapeKey, offset));
          closePicker();
        }}
        onShapePreview={(pick) => {
          previewState(pick && withShape(state, pick.shapeKey, pick.offset));
        }}
      />
    </PackageSurface>
  );
}
