import {
  ChordWindow,
  Drawer,
  PageInstrument,
  Panel,
  ProgressMarkers,
  Taskbar,
  TestPanel,
  Timeline,
} from "@/components";
import { usePerformanceAttribute } from "@/hooks";

const IS_TEST_BUILD = import.meta.env.VITE_TEST_PANEL === "on";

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
      {IS_TEST_BUILD ? <TestPanel /> : null}
    </>
  );
}
