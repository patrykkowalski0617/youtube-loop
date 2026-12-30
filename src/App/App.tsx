import {
  Drawer,
  FretboardWindow,
  Panel,
  PlayerButton,
  ProgressMarkers,
  Timeline,
} from "@/components";

export function App() {
  return (
    <>
      <PlayerButton />
      <ProgressMarkers />
      <Timeline />
      <Drawer />
      <FretboardWindow />
      <Panel />
    </>
  );
}
