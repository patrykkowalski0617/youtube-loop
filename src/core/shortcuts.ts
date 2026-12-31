export type ShortcutCode =
  "Space" | "KeyR" | "KeyS" | "KeyP" | "KeyB" | "BracketLeft" | "BracketRight" | "KeyZ" | "KeyY";

export type ShortcutAction =
  | "playFromStart"
  | "toggleLoop"
  | "addFragment"
  | "setStart"
  | "setEnd"
  | "addPoint"
  | "tapBeat"
  | "undo"
  | "redo";

export interface KeyChord {
  code: ShortcutCode;
  ctrl: boolean;
  shift: boolean;
}

export interface Shortcut {
  action: ShortcutAction;
  chords: readonly KeyChord[];
}

export interface KeyPress {
  code: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
}

const plain = (code: ShortcutCode): KeyChord => ({ code, ctrl: false, shift: false });
const withCtrl = (code: ShortcutCode, shift = false): KeyChord => ({ code, ctrl: true, shift });

export const SHORTCUTS: readonly Shortcut[] = [
  { action: "playFromStart", chords: [plain("Space")] },
  { action: "toggleLoop", chords: [plain("KeyR")] },
  { action: "addFragment", chords: [plain("KeyS")] },
  { action: "setStart", chords: [plain("BracketLeft")] },
  { action: "setEnd", chords: [plain("BracketRight")] },
  { action: "addPoint", chords: [plain("KeyP")] },
  { action: "tapBeat", chords: [plain("KeyB")] },
  { action: "undo", chords: [withCtrl("KeyZ")] },
  { action: "redo", chords: [withCtrl("KeyZ", true), withCtrl("KeyY")] },
];

const chordMatches = (chord: KeyChord, press: KeyPress): boolean =>
  chord.code === press.code && chord.ctrl === press.ctrl && chord.shift === press.shift;

export function findShortcut(
  press: KeyPress,
  shortcuts: readonly Shortcut[] = SHORTCUTS,
): ShortcutAction | null {
  if (press.alt) return null;
  const hit = shortcuts.find((shortcut) => shortcut.chords.some((c) => chordMatches(c, press)));
  return hit?.action ?? null;
}
