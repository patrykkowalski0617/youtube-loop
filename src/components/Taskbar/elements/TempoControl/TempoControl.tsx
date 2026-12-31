import { usePlayerStore } from "@/hooks";
import { tempoLabel } from "../../helpers";
import { TaskbarItem } from "../TaskbarItem";

export function TempoControl() {
  const settings = usePlayerStore((s) => s.settings);
  const playing = usePlayerStore((s) => s.playing);
  const currentSpeed = usePlayerStore((s) => s.currentSpeed);
  return <TaskbarItem id="tempo" label={tempoLabel(settings, playing, currentSpeed)} />;
}
