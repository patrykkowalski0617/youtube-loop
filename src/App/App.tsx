import {
  ChordWindow,
  Drawer,
  PageInstrument,
  Panel,
  ProgressMarkers,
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
    </>
  );
}
