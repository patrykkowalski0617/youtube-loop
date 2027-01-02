import { LensLamps, LensTint } from "./elements";
import { LENS_SHAPES, type LensShapeName } from "./helpers";

const LENS_ID = "ytloop-glass-lens";
const RIM_SATURATION = 2;

const CHANNELS = [
  { name: "red", matrix: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "green", matrix: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "blue", matrix: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
] as const;

export function GlassLens({ shape }: { shape: LensShapeName }) {
  const { width, height, bend, map, rim, light } = LENS_SHAPES[shape];
  const box = { x: 0, y: 0, width, height, preserveAspectRatio: "none" };
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id={LENS_ID} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage {...box} href={map} result="map" />
        {light ? <LensLamps box={box} lamps={light.lamps} result="lit" /> : null}
        {CHANNELS.map(({ name }) => (
          <feDisplacementMap
            key={name}
            in={light ? "lit" : "SourceGraphic"}
            in2="map"
            scale={bend[name]}
            xChannelSelector="R"
            yChannelSelector="G"
            result={`bent-${name}`}
          />
        ))}
        {CHANNELS.map(({ name, matrix }) => (
          <feColorMatrix key={name} in={`bent-${name}`} values={matrix} result={name} />
        ))}
        <feBlend in="red" in2="green" mode="screen" result="warm" />
        <feBlend in="warm" in2="blue" mode="screen" result="split" />
        <feColorMatrix in="split" type="saturate" values={`${RIM_SATURATION}`} result="vivid" />
        <feImage {...box} href={rim} result="rim" />
        <feComposite in="vivid" in2="rim" operator="in" result="fringe" />
        <feComposite in="fringe" in2="split" operator="over" result="glass" />
        {light ? (
          <>
            <LensTint box={box} layer={light.glint} />
            <feBlend in={light.glint.name} in2="glass" mode="screen" />
          </>
        ) : null}
      </filter>
    </svg>
  );
}
