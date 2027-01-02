import { BarTable, KeyReadout, SearchNote } from "@/components/BarTable";
import { WindowFrame } from "@/components/WindowFrame";
import { usePlayerStore, useTranslation, useWindowShown } from "@/hooks";

const BARS_FLYOUT_ID = "ytloop-bars-window";

export function BarsFlyout() {
  const t = useTranslation();
  const shown = useWindowShown("bars");
  const videoId = usePlayerStore((s) => s.videoId);
  return (
    <WindowFrame
      id="bars"
      elementId={BARS_FLYOUT_ID}
      shown={shown}
      title={
        <>
          {t.windows.names.bars}
          <SearchNote />
        </>
      }
      actions={<KeyReadout />}
    >
      {shown ? <BarTable key={videoId} shown={shown} /> : null}
    </WindowFrame>
  );
}
