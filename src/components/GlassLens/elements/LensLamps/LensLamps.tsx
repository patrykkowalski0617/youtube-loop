import { Fragment } from "react";

import type { LensBox, LensLayer } from "../../helpers";
import { LensTint } from "../LensTint";

interface LensLampsProps {
  box: LensBox;
  lamps: LensLayer[];
  result: string;
}

export function LensLamps({ box, lamps, result }: LensLampsProps) {
  return (
    <>
      {lamps.map((layer, index) => (
        <Fragment key={layer.name}>
          <LensTint box={box} layer={layer} />
          <feBlend
            in={layer.name}
            in2={index ? `${result}-${index - 1}` : "SourceGraphic"}
            mode="screen"
            result={index === lamps.length - 1 ? result : `${result}-${index}`}
          />
        </Fragment>
      ))}
    </>
  );
}
