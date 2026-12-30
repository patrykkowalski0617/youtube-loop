import {
  ChordWindow,
  Drawer,
  PageFretboard,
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
      <PageFretboard />
      <ChordWindow />
      <ShapeWindow />
      <Taskbar />
    </>
  );
}
