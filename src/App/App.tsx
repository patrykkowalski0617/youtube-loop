import {
  ChordWindow,
  Drawer,
  ErrorBoundary,
  PageInstrument,
  Panel,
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
  Panel,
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
