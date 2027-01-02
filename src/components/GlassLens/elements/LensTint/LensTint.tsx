import type { LensBox, LensLayer } from "../../helpers";

export function LensTint({ box, layer }: { box: LensBox; layer: LensLayer }) {
  const { name, color, image } = layer;
  return (
    <>
      <feImage {...box} href={image} result={`${name}-shape`} />
      <feFlood style={{ floodColor: color }} result={`${name}-ink`} />
      <feComposite in={`${name}-ink`} in2={`${name}-shape`} operator="in" result={name} />
    </>
  );
}
