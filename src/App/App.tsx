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
import { usePerformanceAttribute } from "@/hooks";

export function App() {
  usePerformanceAttribute();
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
