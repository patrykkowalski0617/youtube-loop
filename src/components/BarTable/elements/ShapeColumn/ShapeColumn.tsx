import { useEffect } from "react";

import { type NamedShape } from "@/components/PackageSurface";
import { useTranslation } from "@/hooks";
import { previewState } from "@/store";
import { type ShapeFix } from "../../hooks";

const SAME_NOTES_SIGN = "=";

const endPreview = (): void => {
  previewState(null);
};

export function ShapeColumn({ fix }: { fix: ShapeFix }) {
  const t = useTranslation();
  useEffect(() => endPreview, []);
  const label = t.bars.shapesFor(fix.chord);
  const titleOf = ({ name, twins }: NamedShape): string =>
    [t.bars.useShape(name, fix.chord), twins.length && t.bars.sameNotes(twins.join(", "))]
      .filter(Boolean)
      .join(". ");
  const listed = (shapes: NamedShape[]) =>
    shapes.map((shape) => (
      <button
        key={shape.id}
        type="button"
        className="ytloop-icon-btn ytloop-bars-shape"
        aria-label={shape.name}
        title={titleOf(shape)}
        aria-pressed={shape.id === fix.current}
        onPointerEnter={() => {
          previewState(fix.stateWith(shape));
        }}
        onPointerLeave={endPreview}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) previewState(fix.stateWith(shape));
        }}
        onBlur={endPreview}
        onClick={() => {
          endPreview();
          fix.choose(shape);
        }}
      >
        <span>
          {shape.root ? <i>{shape.root} </i> : null}
          {shape.label}
        </span>
        {shape.twins.length ? <i aria-hidden="true">{SAME_NOTES_SIGN}</i> : null}
      </button>
    ));
  return (
    <div className="ytloop-bars-key-group ytloop-bars-shapes" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="ytloop-bars-shape-list ytloop-scroll">
        {listed(fix.proposed)}
        <span>{t.bars.otherShapes}</span>
        {listed(fix.others)}
      </div>
    </div>
  );
}
