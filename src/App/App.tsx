import {
  ChordWindow,
  Drawer,
  FretboardWindow,
  Panel,
  ProgressMarkers,
  ShapeWindow,
  Taskbar,
  Timeline,
} from "@/components";

export function App() {
  return (
    <>
      <ProgressMarkers />
      <Timeline />
      <Drawer />
      <Panel />
      <FretboardWindow />
      <ChordWindow />
      <ShapeWindow />
      <Taskbar />
    </>
  );
}
