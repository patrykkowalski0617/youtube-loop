import { swallow, TRASH_ICON } from "@/components/ui";

export function BarRemove({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      className="ytloop-bar-remove"
      title={label}
      aria-label={label}
      onClick={(e) => {
        swallow(e);
        onRemove();
      }}
      onDoubleClick={swallow}
      onContextMenu={swallow}
      dangerouslySetInnerHTML={TRASH_ICON}
    />
  );
}
