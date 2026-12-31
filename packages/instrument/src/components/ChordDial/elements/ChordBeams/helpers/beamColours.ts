import { color } from "#components/ui";

const mixed = new Map<string, string>();

const mix = (tint: string, share: number) => {
  const key = `${share}:${tint}`;
  const known = mixed.get(key);
  if (known) return known;

  const blend = `color-mix(in oklab, ${tint} ${share}%, ${color.fg})`;
  mixed.set(key, blend);

  return blend;
};

const HOT_SHARE = 26;

const WARM_SHARE = 55;

export const hotCore = (tint: string) => mix(tint, HOT_SHARE);

export const warmCore = (tint: string) => mix(tint, WARM_SHARE);
