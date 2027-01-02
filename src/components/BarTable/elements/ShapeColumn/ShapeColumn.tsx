import { useEffect } from "react";

import { type NamedShape } from "@/components/PackageSurface";
import { useTranslation } from "@/hooks";
import { previewState } from "@/store";
import { type ShapeFix } from "../../hooks";

const endPreview = (): void => {
  previewState(null);
};

export function ShapeColumn({ fix }: { fix: ShapeFix }) {
  const t = useTranslation();
  useEffect(() => endPreview, []);
  const label = t.bars.shapesFor(fix.chord);
  const titleOf = ({ names: [first, ...rest] }: NamedShape): string =>
    [
      t.bars.useShape(first?.name ?? "", fix.chord),
      rest.length && t.bars.sameNotes(rest.map(({ name }) => name).join(", ")),
    ]
      .filter(Boolean)
      .join(". ");
  const listed = (shapes: NamedShape[]) =>
    shapes.map((shape) => (
      <button
        key={shape.names[0]?.id}
        type="button"
        className="ytloop-icon-btn ytloop-bars-shape"
        aria-label={shape.names.map(({ name }) => name).join(", ")}
        title={titleOf(shape)}
        aria-pressed={shape.names.some(({ id }) => id === fix.current)}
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
        {shape.names.map(({ id, root, label: shapeLabel }) => (
          <span key={id}>
            {root ? <i>{root} </i> : null}
            {shapeLabel}
          </span>
        ))}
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
