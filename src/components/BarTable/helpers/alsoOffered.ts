import { type ChordChoices } from "@/components/PackageSurface";

const OFFERED = 4;

export function alsoOffered(
  { alsoUsed, alsoLikely }: ChordChoices,
  present: string,
): ChordChoices["alsoUsed"] {
  const all = [...alsoUsed, ...alsoLikely];
  const weightOf = ({ name, isLikely }: (typeof all)[number]): number =>
    name === present ? 2 : Number(isLikely);
  const chosen = new Set([...all].sort((a, b) => weightOf(b) - weightOf(a)).slice(0, OFFERED));
  return all.filter((choice) => chosen.has(choice));
}
