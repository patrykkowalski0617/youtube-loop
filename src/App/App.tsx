import {
  ChordWindow,
  Drawer,
  PageInstrument,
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
      <Taskbar />
      <Panel />
      <PageInstrument />
      <ChordWindow />
      <ShapeWindow />
    </>
  );
}
