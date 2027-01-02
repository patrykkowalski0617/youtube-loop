import {
  ChordWindow,
  Drawer,
  ErrorBoundary,
  LoopControls,
  PageInstrument,
  ProgressMarkers,
  SaveNotice,
  Taskbar,
  Timeline,
} from "@/components";
import { usePerformanceAttribute } from "@/hooks";

const PARTS = [
  ProgressMarkers,
  Timeline,
  Drawer,
  Taskbar,
  LoopControls,
  PageInstrument,
  ChordWindow,
  SaveNotice,
];

export function App() {
  usePerformanceAttribute();
  return PARTS.map((Part, place) => (
    <ErrorBoundary key={place}>
      <Part />
    </ErrorBoundary>
  ));
}
