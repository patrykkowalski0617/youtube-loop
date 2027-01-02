import { useTranslation } from "@/hooks";
import { forgetFailure } from "@/player";

interface BarSearchNewsProps {
  news: string;
  failed: boolean;
}

export function BarSearchNews({ news, failed }: BarSearchNewsProps) {
  const t = useTranslation();
  return (
    <>
      <output className="ytloop-bars-question ytloop-bars-news ytloop-bars-push">{news}</output>
      {failed ? (
        <button type="button" className="ytloop-icon-btn" onClick={forgetFailure}>
          {t.bars.dismiss}
        </button>
      ) : null}
    </>
  );
}
