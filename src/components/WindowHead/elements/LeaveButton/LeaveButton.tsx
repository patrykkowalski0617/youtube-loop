import { CLOSE_SVG, MINIMIZE_SVG } from "@/components/ui";

const ICONS = {
  minimize: { __html: MINIMIZE_SVG },
  close: { __html: CLOSE_SVG },
};

export interface LeaveButtonProps {
  leave: keyof typeof ICONS;
  leaveLabel: string;
  onLeave: () => void;
}

export function LeaveButton({ leave, leaveLabel, onLeave }: LeaveButtonProps) {
  return (
    <button
      type="button"
      className="ytloop-minimize"
      title={leaveLabel}
      aria-label={leaveLabel}
      onClick={onLeave}
      dangerouslySetInnerHTML={ICONS[leave]}
    />
  );
}
