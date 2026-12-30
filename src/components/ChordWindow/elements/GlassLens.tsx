import { DIAL_MAX_SIZE } from "@patryk/instrument/dialFootprint";

const LENS_ID = "ytloop-glass-lens";
const BEND_PX = 56;
const FLAT_SHARE = 0.62;
const RADIUS = DIAL_MAX_SIZE / 2;
const NO_BEND = "rgb(128,128,0)";

const LENS_MAP = [
  `<svg xmlns="http://www.w3.org/2000/svg" width="${DIAL_MAX_SIZE}" height="${DIAL_MAX_SIZE}">`,
  '<linearGradient id="x"><stop stop-color="red"/><stop offset="1" stop-color="black"/></linearGradient>',
  '<linearGradient id="y" x2="0" y2="1"><stop stop-color="lime"/><stop offset="1" stop-color="black"/></linearGradient>',
  `<radialGradient id="c"><stop offset="${FLAT_SHARE}" stop-color="${NO_BEND}"/><stop offset="1" stop-color="${NO_BEND}" stop-opacity="0"/></radialGradient>`,
  '<rect width="100%" height="100%" fill="url(#x)"/>',
  '<rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/>',
  `<circle cx="${RADIUS}" cy="${RADIUS}" r="${RADIUS}" fill="url(#c)"/>`,
  "</svg>",
].join("");

const LENS_MAP_URL = `data:image/svg+xml,${encodeURIComponent(LENS_MAP)}`;

export function GlassLens() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id={LENS_ID} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage
          href={LENS_MAP_URL}
          x="0"
          y="0"
          width={DIAL_MAX_SIZE}
          height={DIAL_MAX_SIZE}
          preserveAspectRatio="none"
          result="map"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="map"
          scale={BEND_PX}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
}
