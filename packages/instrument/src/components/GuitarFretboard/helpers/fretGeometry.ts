import { numberOfFrets } from "../constants";

interface Geometry {
  fret0Center: number;
  stride: number;
}

export const measureFrets = (container: HTMLElement): Geometry | null => {
  const c0 = container.querySelector<HTMLElement>('[data-fret="0"]');
  const c1 = container.querySelector<HTMLElement>('[data-fret="1"]');
  if (!c0 || !c1) return null;

  const containerRect = container.getBoundingClientRect();
  const r0 = c0.getBoundingClientRect();
  const r1 = c1.getBoundingClientRect();
  const stride = r1.left - r0.left;
  if (stride <= 0) return null;

  const fret0Center = r0.left - containerRect.left + container.scrollLeft + r0.width / 2;
  return { fret0Center, stride };
};

export const applySpacers = (container: HTMLElement, span: number) => {
  const content = container.querySelector<HTMLElement>("[data-fb-content]");
  const lead = container.querySelector<HTMLElement>('[data-fb-spacer="leading"]');
  const trail = container.querySelector<HTMLElement>('[data-fb-spacer="trailing"]');
  const first = container.querySelector<HTMLElement>('[data-fret="0"]');
  const last = container.querySelector<HTMLElement>(`[data-fret="${numberOfFrets - 1}"]`);
  if (!content || !lead || !trail || !first || !last) return;

  const contentRect = content.getBoundingClientRect();
  const firstRect = first.getBoundingClientRect();
  const lastRect = last.getBoundingClientRect();

  const firstCenter = firstRect.left + firstRect.width / 2 - contentRect.left;
  const lastCenter = lastRect.left + lastRect.width / 2 - contentRect.left;
  const stride = (lastCenter - firstCenter) / (numberOfFrets - 1);

  const half = container.clientWidth / 2;
  const midOffset = ((span - 1) / 2) * stride;
  const lowMid = firstCenter + midOffset;
  const highMid = lastCenter - midOffset;

  lead.style.flexBasis = `${Math.max(0, half - lowMid)}px`;
  trail.style.flexBasis = `${Math.max(0, half - (contentRect.width - highMid))}px`;
};
