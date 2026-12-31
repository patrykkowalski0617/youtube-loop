import { lazy, Suspense, useContext } from "react";
import * as Dialog from "@radix-ui/react-dialog";

import { LanguageContext } from "#i18n";


import { useShapeSelector } from "../../hooks";

import type { ShapeSelectorProps } from "../../types";
import * as S from "./parts";

const ShapePicker = lazy(() =>
  import("#components/ShapePicker").then((m) => ({ default: m.ShapePicker })),
);

export function SelectorDialog(props: ShapeSelectorProps) {
  const language = useContext(LanguageContext);
  const {
    triggerRef,
    open,
    onOpenChange,
    carried,
    host,
    name,
    label,
    ariaLabel,
    closeLabel,
    placeholder,
    disabled,
    selected,
    pick,
  } = useShapeSelector(props);
  const { state } = props;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <S.Row>
        <Dialog.Trigger asChild>
          <S.Trigger
            ref={triggerRef}
            disabled={disabled}
            aria-label={ariaLabel}
          >
            {name ? (
              <>
                <S.RootNote>{name.rootNote}</S.RootNote>
                {name.shapeName}
              </>
            ) : (
              (label ?? <S.Placeholder>{placeholder}</S.Placeholder>)
            )}
          </S.Trigger>
        </Dialog.Trigger>
      </S.Row>
      <Dialog.Portal container={host}>
        <S.Overlay style={carried} />
        <S.Content aria-describedby={undefined} style={carried}>
          <S.HiddenTitle>{placeholder}</S.HiddenTitle>
          <S.Close aria-label={closeLabel}>
            <S.CloseGlyph viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </S.CloseGlyph>
          </S.Close>
          <Suspense fallback={null}>
            <ShapePicker
              musicKey={state.unifiedMusicKeysDataKey}
              baseChordKey={state.baseChordDataKey}
              selected={selected}
              language={language}
              onShapePick={pick}
            />
          </Suspense>
        </S.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
