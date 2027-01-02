type Tone = "light" | "metal" | "shade" | "deep" | "soft" | "dark";

type Stop = readonly [offset: number, tone: Tone];

const COVER: readonly Stop[] = [
  [0, "soft"],
  [0.14, "deep"],
  [1, "dark"],
];
const HEAD: readonly Stop[] = [
  [0, "deep"],
  [0.25, "light"],
  [0.5, "metal"],
  [0.78, "light"],
  [1, "deep"],
];
const METAL: readonly Stop[] = [
  [0, "light"],
  [0.45, "metal"],
  [0.8, "shade"],
  [1, "deep"],
];
const RUBBER: readonly Stop[] = [
  [0, "soft"],
  [0.7, "dark"],
  [1, "dark"],
];
const LIT_FROM = { cx: 0.32, cy: 0.28, r: 0.85 };

const GRAINS = [
  { id: "ytloop-tape-satin", frequency: 1.4, strength: 0.24 },
  { id: "ytloop-tape-crackle", frequency: 1.1, strength: 0.13 },
] as const;
const GREY = "1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1";

const stopsOf = (stops: readonly Stop[]) =>
  stops.map(([offset, tone]) => (
    <stop key={offset} className={`ytloop-tape-tone-${tone}`} offset={offset} />
  ));

export function Paints() {
  return (
    <defs>
      {GRAINS.map(({ id, frequency, strength }) => (
        <filter key={id} id={id} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={2} />
          <feColorMatrix values={GREY} result="grain" />
          <feComposite
            in="SourceGraphic"
            in2="grain"
            operator="arithmetic"
            k2={1}
            k3={strength}
            k4={-strength / 2}
          />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      ))}
      <linearGradient id="ytloop-tape-cover" x1="0" y1="0" x2="0" y2="1">
        {stopsOf(COVER)}
      </linearGradient>
      <linearGradient id="ytloop-tape-head" x1="0" y1="0" x2="1" y2="0">
        {stopsOf(HEAD)}
      </linearGradient>
      <radialGradient id="ytloop-tape-metal" {...LIT_FROM}>
        {stopsOf(METAL)}
      </radialGradient>
      <radialGradient id="ytloop-tape-rubber" {...LIT_FROM}>
        {stopsOf(RUBBER)}
      </radialGradient>
    </defs>
  );
}
