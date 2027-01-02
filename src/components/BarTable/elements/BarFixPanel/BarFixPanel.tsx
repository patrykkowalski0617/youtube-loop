import { type KeyboardEvent, useLayoutEffect, useRef } from "react";

import { everyChoice, relativeMinorOf, tonicNameOf } from "@/components/PackageSurface";
import { Segmented } from "@/components/Segmented";
import { WindowHead } from "@/components/WindowHead";
import { BAR_PARTS, joinClasses } from "@/core";
import { useTranslation } from "@/hooks";
import { type ChordFix } from "../../hooks";
import { ChoiceList } from "../ChoiceList";
import { ShapeColumn } from "../ShapeColumn";

const KEY_CLASS = "ytloop-icon-btn ytloop-bars-chord-key";
const LIKELY_CLASS = "is-likely";

interface BarFixPanelProps {
  fix: ChordFix;
}

export function BarFixPanel({ fix }: BarFixPanelProps) {
  const t = useTranslation();
  const title = t.bars.fixBar((fix.target ?? 0) + 1);
  const parts = BAR_PARTS.map((value) => ({ value, label: t.bars.parts[value] }));
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    panel.current?.showPopover();
  }, []);
  const { centre } = fix;
  const minorTonic = centre && relativeMinorOf(centre);
  const titleOf = (leadsToMinor: boolean, isLikely: boolean): string | undefined =>
    [leadsToMinor && minorTonic && t.bars.leadsTo(minorTonic), isLikely && t.bars.likely]
      .filter(Boolean)
      .join(". ") || undefined;
  const groups = [
    {
      label: centre ? t.bars.inKey(t.keys.named(tonicNameOf(centre), centre.mode)) : "",
      choices: fix.choices.inKey,
    },
    { label: t.bars.alsoUsed, choices: fix.choices.alsoUsed },
    { label: t.bars.alsoLikely, choices: fix.choices.alsoLikely },
  ].filter(({ choices }) => choices.length);
  const lists = [
    { label: t.bars.alsoLikely, choices: fix.choices.alsoLikely },
    { label: t.bars.rest, choices: fix.choices.others },
  ]
    .filter(({ choices }) => choices.length)
    .map(({ label, choices }) => ({
      label,
      choices: choices.map(({ name }) => ({ id: name, name })),
    }));
  const hasLikely = everyChoice(fix.choices).some(({ isLikely }) => isLikely);
  const closeOnEscape = (e: KeyboardEvent): void => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    fix.close();
  };
  return (
    <div
      ref={panel}
      popover="manual"
      className="ytloop-bars-fix"
      role="dialog"
      aria-label={title}
      onKeyDown={closeOnEscape}
    >
      <WindowHead title={title} leave="close" leaveLabel={t.bars.closeFix} onLeave={fix.close} />
      <div className="ytloop-bars-controls">
        {fix.canSplit ? (
          <Segmented choices={parts} current={fix.part} onPick={fix.setPart} />
        ) : null}
        <ChoiceList label={t.bars.otherChord} groups={lists} onChoose={fix.choose} />
      </div>
      <div className="ytloop-bars-key-groups">
        {groups.map(({ label, choices }) => (
          <div key={label} className="ytloop-bars-key-group" role="group" aria-label={label}>
            <span>{label}</span>
            <div className="ytloop-bars-keys">
              {choices.map(({ name, leadsToMinor, isLikely }) => (
                <button
                  key={name}
                  type="button"
                  className={joinClasses(KEY_CLASS, isLikely && LIKELY_CLASS)}
                  title={titleOf(leadsToMinor, isLikely)}
                  aria-pressed={name === fix.before}
                  onClick={() => {
                    fix.choose(name);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ))}
        {fix.shapes ? <ShapeColumn fix={fix.shapes} /> : null}
      </div>
      {hasLikely ? <p className="ytloop-bars-legend">{t.bars.likely}</p> : null}
    </div>
  );
}
