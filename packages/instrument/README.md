# @patryk/instrument

A guitar fretboard, a piano, a chord dial and a shape picker for React, together with the
music knowledge base they are built on. A project picks a key, a chord and a
shape; the fretboard shows the matching notes.

The package draws things and reports gestures. It does not play sound, keep
state, run exercises or decide anything about the page around it. What a
gesture means, and what happens next, is for the project to decide.

Proprietary — see [LICENSE](LICENSE). No use outside the owner's projects.

- [Requirements](#requirements)
- [Installing](#installing)
- [Entries](#entries)
- [Quick start](#quick-start)
- [The fretboard](#the-fretboard)
  - [Props](#fretboard-props)
  - [Shape state](#shape-state)
  - [Ranges](#ranges)
  - [View](#view)
  - [Marks](#marks)
  - [Events](#fretboard-events)
  - [The controller](#the-controller)
  - [The shape selector](#the-shape-selector)
- [The piano](#the-piano)
- [The chord dial](#the-chord-dial)
- [The shape picker](#the-shape-picker)
- [Language](#language)
- [Look](#look)
  - [What the project must provide](#what-the-project-must-provide)
  - [Colours](#colours)
  - [Elevation shadows](#elevation-shadows)
  - [Fretboard palette](#fretboard-palette)
  - [Wood texture](#wood-texture)
  - [Stacking](#stacking)
- [Shadow DOM](#shadow-dom)
- [Music theory](#music-theory)
- [The design base](#the-design-base)
- [Testing](#testing)
- [Behaviour worth knowing](#behaviour-worth-knowing)
- [Developing the package](#developing-the-package)

## Requirements

| What | Version |
|---|---|
| `react`, `react-dom` | `^19.2.0` (peer dependencies) |
| `styled-components` | `^6.3.5` (peer dependency) |
| A bundler that compiles TypeScript and imports image files | Vite 7 is what the package is developed with |
| TypeScript, if the project type-checks | `moduleResolution: "bundler"`, and `vite/client` (or your bundler's equivalent) in `types`, so the `.webp` import type-checks |

The package ships its **TypeScript source**, not a build: every entry points at
a `.ts` file. It is ESM with `"sideEffects": false`, so whatever a project does
not import is dropped from its bundle.

Inside the package, modules reach each other through Node subpath imports
(`#data`, `#utils`, `#components/...`) declared in its own `package.json`. A
project needs no alias or bundler setting for them.

## Installing

**Inside this repo**, add it as a workspace dependency:

```json
"dependencies": {
  "@patryk/instrument": "workspace:*"
}
```

The project then uses the package's source directly. Editing the package needs
no build step, and Fast Refresh works across the boundary.

**Outside this repo** (YouTube Loop) there is no published build yet. Delivery
is planned as FP-8 in [docs/fretboard-package.md](../../docs/fretboard-package.md):
a packed, versioned file, or a direct link to `packages/fretboard` while both
projects live on one machine.

## Entries

Import only from these. Anything deeper is internal and may change without
notice.

| Entry | What it holds |
|---|---|
| `@patryk/instrument/fretboard` | `GuitarFretboard`, `createFretboardController`, the fretboard's types, constants, helpers and context hooks |
| `@patryk/instrument/piano` | `Piano`, its props and state types |
| `@patryk/instrument/dial` | `ChordDial`, `ShapePicker`, their types, and the `Language` type |
| `@patryk/instrument/theory` | the music knowledge base and the functions over it |
| `@patryk/instrument/ui` | the design base: tokens, materials, animations, a few generic components and hooks |
| `@patryk/instrument/dialFootprint` | `DIAL_MAX_SIZE` alone, so a layout can reserve the dial's space without loading the dial |
| `@patryk/instrument/testing` | `stubMatchMedia`, a `window.matchMedia` stub for tests |

`/dial` is heavier than the others. Load it lazily if the dial is not on the
first screen.

## Quick start

A fretboard, a dial and a picker, wired together with plain React state. This
is what `apps/playground` does, minus its event log.

```tsx
import { useState } from "react";

import { ChordDial, type ShapePick, ShapePicker } from "@patryk/instrument/dial";
import {
  createFretboardController,
  type FretboardShapeState,
  GuitarFretboard,
} from "@patryk/instrument/fretboard";
import {
  type DiatonicMode,
  getDefaultShapeSelection,
  type SegmentRange,
} from "@patryk/instrument/theory";

const INITIAL_SHAPE: FretboardShapeState = {
  unifiedMusicKeysDataKey: "C",
  baseChordDataKey: "BaseChord1",
  guitarShapeDataKey: "M7",
  semitoneOffsetFromMajorRoot: 0,
};

export function Guitar() {
  const [controller] = useState(createFretboardController);
  const [state, setState] = useState<FretboardShapeState>(INITIAL_SHAPE);
  const [mode, setMode] = useState<DiatonicMode>("ionian");
  const [range, setRange] = useState<SegmentRange>({ start: 3, end: 8 });

  const pickShape = ({ shapeKey, offset }: ShapePick) =>
    setState((current) => ({
      ...current,
      guitarShapeDataKey: shapeKey,
      semitoneOffsetFromMajorRoot: offset,
    }));

  return (
    <>
      <GuitarFretboard
        controller={controller}
        state={state}
        range={range}
        events={{ onRangeChange: setRange, onShapePick: pickShape }}
      />
      <ChordDial
        musicKey={state.unifiedMusicKeysDataKey}
        mode={mode}
        events={{
          onChordPick: (pick) => {
            const shape = getDefaultShapeSelection(pick.musicKey, pick.baseChordKey);
            if (shape)
              setState({
                unifiedMusicKeysDataKey: pick.musicKey,
                baseChordDataKey: pick.baseChordKey,
                ...shape,
              });
            setMode(pick.mode);
          },
          onModeChange: setMode,
        }}
      />
      <ShapePicker
        musicKey={state.unifiedMusicKeysDataKey}
        baseChordKey={state.baseChordDataKey}
        selected={
          state.guitarShapeDataKey && state.semitoneOffsetFromMajorRoot !== null
            ? { shapeKey: state.guitarShapeDataKey, offset: state.semitoneOffsetFromMajorRoot }
            : null
        }
        onShapePick={pickShape}
      />
    </>
  );
}
```

Every component is **controlled**. It shows what it is given and reports what
the user did. Nothing changes until the project passes a new value back. A
fretboard whose `onRangeChange` is ignored does not move.

Without the [elevation shadows](#elevation-shadows) and the
[font](#what-the-project-must-provide) this renders correctly, but flat and in
a fallback typeface.

## The fretboard

```tsx
import { GuitarFretboard } from "@patryk/instrument/fretboard";
```

A 25-column neck (the open string plus 24 frets) with six strings, the box
position strip beneath it, and, by default, the [shape selector](#the-shape-selector).
It is 1400 px wide (`FRETBOARD_WIDTH`) and scrolls horizontally in a narrower
container.

### Fretboard props

| Prop | Type | Default | |
|---|---|---|---|
| `controller` | `FretboardController` | — **required** | see [The controller](#the-controller) |
| `state` | `FretboardShapeState` | — **required** | what to show, see [Shape state](#shape-state) |
| `range` | `SegmentRange` | — **required** | the fret window, see [Ranges](#ranges) |
| `shownRange` | `SegmentRange` | `range` | |
| `playedRange` | `SegmentRange` | `range` | |
| `maxSpan` | `number \| null` | `null` | |
| `rangeLocked` | `boolean` | `false` | |
| `positions` | `readonly FretboardPosition[]` | `[]` | |
| `visibleStrings` | `readonly number[]` | all six | see [View](#view) |
| `showIntervals` | `boolean` | `false` | |
| `isPlaying` | `boolean` | `false` | |
| `editable` | `boolean` | `true` | |
| `shapeHidden` | `boolean` | `false` | |
| `fingeringVariant` | `number \| null` | `null` | |
| `noteEditing` | `boolean` | `false` | |
| `marks` | `Partial<FretboardMarks>` | none | see [Marks](#marks) |
| `events` | `FretboardEvents` | none | see [Events](#fretboard-events) |
| `theme` | `FretboardTheme` | built-in palette | see [Fretboard palette](#fretboard-palette) |
| `woodTexture` | `string` (URL) | built-in texture | see [Wood texture](#wood-texture) |
| `overlay` | `ReactNode` | none | drawn over the neck, across all its frets; it takes no pointer events. Place things by percentage of the neck, `numberOfFrets` wide |
| `shapeSelector` | `boolean` | `true` | show the [shape selector](#the-shape-selector) |
| `language` | `Language` | `"en"` | language of the shape selector |

Objects and arrays passed as props should keep their identity between renders
when their content has not changed (`useState`, `useMemo`, module constants).
The board memoizes on them. `events` is the exception: it may be a fresh
object every render (see [Events](#fretboard-events)).

### Shape state

```ts
interface FretboardShapeState {
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null; // the key: "C" … "B"
  baseChordDataKey: BaseChordDataKey | null;               // the chord function: "BaseChord1" …
  guitarShapeDataKey: GuitarShapeDataKey | null;           // the shape: "M7", "minor_pent", "dorian" …
  semitoneOffsetFromMajorRoot: number | null;              // where the shape is rooted, in semitones from the key's major root
  customShapePitchClasses?: number[] | null;               // a hand-made shape instead of a catalogue one
}
```

These four keys decide which notes are shape notes. If any of them is `null`,
the neck shows no shape.

- **Keys.** `UnifiedMusicKeysDataKey` is one of `C Db D Eb E F G Ab A Bb B`.
- **Chords.** `BaseChordDataKey` is one of `BaseChord1 BaseChord1_7 BaseChord2
  BaseChord3 BaseChord3Ph BaseChord4 BaseChord4_7 BaseChord5 BaseChord6
  BaseChord6_M7 BaseChord7 BaseChord7dim`. These are the chord's function in
  the key (I, ii, iii, …), not its letter name.
- **Shapes.** `GuitarShapeDataKey` comes from `GUITAR_SHAPES`. It covers
  arpeggios (`M7`, `m7`, `dominant`, `m7b5`, `dim7`, …), pentatonics
  (`minor_pent`, `major_pent`), the modes (`ionian` … `locrian`) and further
  scales.
- **Valid pairs.** Not every shape fits every chord. Ask the theory functions
  for valid combinations instead of building them by hand:
  - `getDefaultShapeSelection(key, chord)` gives the default shape and offset
    for a chord.
  - `getSortedShapeOptions` and `getAvailableShapesForChord` list all of them.
- **Stable keys.** Data keys are permanent. A displayed name may change; a key
  never does. That makes them safe to store.
- **Custom shapes.** `customShapePitchClasses` (0–11, relative to C) replaces
  the catalogue shape's notes. The selector then reads "Custom shape".

### Ranges

`SegmentRange` is `{ start, end }` in fret indices from `0` (the open string)
to `24`. **`start` is inclusive and `end` is exclusive**: `{ start: 3, end: 8 }`
covers frets 3–7. The smallest useful window is four frets
(`MIN_FRET_RANGE_SPAN`).

The board takes the window as one, two or three values:

| Prop | Meaning |
|---|---|
| `range` | what was asked for: the user's drag, a scroll, a key change |
| `shownRange` | what the neck shows, if the project corrected `range` |
| `playedRange` | what an exercise plays, if that differs again |

A project with no correction of its own passes `range` alone. The other two
exist for projects that widen or narrow the window themselves. The original
app shows a form that does not fit in five frets as a six-fret window, but
plays only its nearest five-fret part.

- **Box marker glow.** The box markers' glow follows `range`. A window the
  project widened on its own initiative therefore does not replay the glow.
- **Hidden alternate fingerings.** Alternate fingerings are hidden over
  `playedRange`.

The other range props:

- **`maxSpan`.** On a narrow screen, the board measures how many frets fit and
  reports it through `onMaxSpanChange`. Pass the number back as `maxSpan`, and
  the range markers stop a drag from going wider. On a wide screen it reports
  `null`.
- **`rangeLocked`.** When `true`, the neck slides back after a scroll instead of
  moving the window. Use it while an exercise holds the range.
- **`positions`.** A list of `{ start, label }`. When non-empty, the box strip
  becomes a navigator: a marker at a listed `start` shows its `label` and
  reports a press through `onPositionPress(start)`.

### View

| Prop | Effect |
|---|---|
| `visibleStrings` | indices of the strings in play, `0` being the high E and `5` the low E. Strings outside the list are drawn as out of play; the user can drag across the strings to change it (`onVisibleStringsChange`) |
| `showIntervals` | label notes with their interval (`1`, `3`, `b7` …) instead of their note name |
| `isPlaying` | playback is running. The neck stops repainting from `state` and shows what the controller is given |
| `editable` | `false` hides candidates, border cells and the repeated-note warning, for a board the user only reads |
| `shapeHidden` | hide the shape notes; marks stay. For blind exercises |
| `fingeringVariant` | `null` shows every fingering in the window; a number hides the alternate fingerings except that one |
| `noteEditing` | the cells' gestures fire and the cursor shows it. See `onNoteToggle` / `onTargetToggle` |

### Marks

Everything an exercise or a player paints over the shape. Every field is
optional.

| Field | Type | |
|---|---|---|
| `paint` | `Paint` | the cells to frame in colour, see [Paint](#paint) |
| `lockedNoteIds` | `readonly string[]` | notes held lit, as `NoteId`s (`"C#-3"`) |
| `hoverNoteId` | `string \| null` | the note lit as hovered, usually fed back from `onNoteHover` |

`FretboardCoordinate` is `[string, fret]`.

#### Paint

`Paint` is a `ReadonlyMap<string, CellPaint>`. The key is `"string-fret"`, e.g.
`"2-7"`. A painted cell is drawn even where the shape shows nothing. The board
does not decide what deserves a frame; the project does.

```ts
interface CellPaint {
  tone: NoteTone;
  second?: NoteTone;                       // splits the frame in two halves
  arrow?: { tone: NoteTone; up: boolean }; // drawn on a split frame only
}
```

`NoteTone` is `"start"`, `"target"`, `"chordA"`, `"chordB"`, `"chordABoundary"`
or `"chordBBoundary"`. `chordA` and `chordB` are drawn without a glow. With an
`arrow`, its tone takes the upper half when it points up and the lower half when
it points down.

Two layers can paint a cell: `marks.paint`, and the `paint` of the payload on
the controller. A live `start` over a painted payload cell splits the frame; a
live `target` stays; otherwise the payload's tone wins.

Keep the map and its values the same objects while nothing changes: a cell whose
paint is the same object is not drawn again.

### Fretboard events

```ts
interface FretboardEvents {
  onRangeChange?: (range: SegmentRange, cause: "user" | "fit") => void;
  onMaxSpanChange?: (maxSpan: number | null) => void;
  onVisibleStringsChange?: (strings: number[]) => void;
  onNoteHover?: (noteId: string | null) => void;
  onNotePress?: (note: FretboardNote) => void;
  onNoteToggle?: (note: FretboardNote, action: "enable" | "disable") => void;
  onTargetToggle?: (note: FretboardNote) => void;
  onPositionPress?: (start: number) => void;
  onShapePick?: (pick: ShapePick) => void;
}

interface FretboardNote {
  coordinate: FretboardCoordinate;
  noteId: string;               // "C#-3"
  sharpNoteName: SharpNoteName | null;
  pitchClass: number | null;    // 0–11
}
```

Every callback is optional. The board wraps the object once and always calls
the latest one. Passing fresh arrow functions on every render costs nothing,
and no effect re-subscribes.

| Event | Fires when |
|---|---|
| `onRangeChange` | the window should move. `cause` says why: `"user"` for a marker drag or a scroll, `"fit"` when the board had to shrink the window to the screen. Pass the range back as `range` |
| `onMaxSpanChange` | the number of frets that fit the screen changed (see `maxSpan`) |
| `onVisibleStringsChange` | the user dragged across the strings |
| `onNoteHover` | the pointer entered a note, or left (`null`) |
| `onNotePress` | any press on a note |
| `onNoteToggle` | with `noteEditing`: a single tap asks to switch the note on or off |
| `onTargetToggle` | with `noteEditing`: a double tap or a hold asks to make the note a target, or stop |
| `onPositionPress` | a navigator marker was pressed (see `positions`) |
| `onShapePick` | a shape was picked in the [shape selector](#the-shape-selector) |

A cell reports gestures, not edits. Whether a toggle changes anything is for
the project to decide, then reflect in `state` or `marks`.

#### Editing the shape and the targets

The rules for those two gestures are pure functions, so a project keeps the
data and does not rewrite them.

```tsx
const events: FretboardEvents = {
  onNoteToggle: ({ pitchClass }, action) => {
    const change = pitchClass === null ? null : toggleShapeNote(state, pitchClass, action);
    if (change) setState({ ...state, ...change });
  },
  onTargetToggle: ({ sharpNoteName }) => {
    const next = sharpNoteName && toggleTargetNote(state, targets, sharpNoteName);
    if (next) setTargets(next);
  },
};
const paint = useMemo(() => getTargetPaint(state, range, targets), [state, range, targets]);
```

- `toggleShapeNote` (`/theory`) adds or removes a note. A set that equals a
  catalogue shape becomes that shape, with `customShapePitchClasses: null`;
  any other becomes a custom shape. Start from any shape, or take every note
  away and build one. Clear the custom set when a chord or a shape is picked.
- `toggleTargetNote` (`/theory`) switches a chord tone's highlight on or off
  and returns the new indices into the chord stacked in thirds, `0` the root,
  `1` the third, `3` the seventh. It returns `null`, and changes nothing, for a
  note outside the chord or one to avoid over it.
- `getTargetPaint` (`/fretboard`) is the `marks.paint` for those indices: the
  shape's cells in `range` holding a target. Without indices it takes
  `DEFAULT_TARGET_NOTE_INDICES`, the third and the seventh.
- The gestures need `noteEditing`, and `editable` for the notes that can be
  added; they are off while `isPlaying`.

### The controller

```ts
const [controller] = useState(createFretboardController);
```

A small store. Create one per board, keep it for the board's lifetime, and pass
it as `controller`. It carries what changes too often to go through React:

| Method | |
|---|---|
| `play(note)` | light the note being played. `note` is `{ coordinate, tone }`; `{ coordinate: null, tone: null }` clears it. Call it on every strike |
| `show(payload)` | paint the front layer now |
| `prepare(payload)` | paint the back layer, unseen |
| `reveal()` | swap the layers in one frame |

- **`play(note)`.**
  - `tone` is one of `"start"`, `"target"`, a `RunTone` or `null`.
- **Repainting.** The board calls `show` itself whenever `state` or the view
  changes. A project only needs `show`, `prepare` and `reveal` to change the
  shape **during playback** without a dropped frame. Prepare the next shape
  ahead of time, then reveal it on the beat.
- **Building a payload.** Use `noteBufferPayload(state, grid, paint, view)`,
  with `grid` from `computeBrickGrid(state)`.
- **Reading.** `controller.getState()` and `controller.subscribe(selector,
  listener)` are available.

### The shape selector

Beneath the neck, the board shows a raised button naming the current shape
(e.g. "C M7 Arp"). Pressing it opens a dialog with the [shape picker](#the-shape-picker);
picking a shape closes the dialog and fires `onShapePick`.

- **When it is disabled.** The button is disabled until `state` has a key and
  a chord.
- **Lazy loading.** The picker's list is loaded on first open, so the board is
  no heavier to show.
- **Turning it off.** Pass `shapeSelector={false}` when the project changes
  shapes through its own element. The original app does: its brick is that
  element.

## The piano

```tsx
import { Piano } from "@patryk/instrument/piano";

<Piano state={state} showIntervals />;
```

A keyboard that shows the same state as the fretboard, from the same data. It
only displays: hovering and pressing do nothing, and it has no events.

| What | On the keys |
|---|---|
| the base chord | the neck's chord marker, behind the label |
| a shape note | a solid label |
| a note of the key outside the shape | a faint label, as on the neck |
| an avoid note | either label tinted red |
| a candidate (with `showCandidates`) | an empty outline |

Every octave shown is marked alike. The chord markers need only the key and
the chord; the labels need all four keys of the state.

| Prop | Type | Default | |
|---|---|---|---|
| `state` | `PianoState` | — **required** | the [shape state](#shape-state); `customShapePitchClasses` always applies |
| `firstNoteId` | `NoteId` | `"E-2"` | the lowest key |
| `numberOfKeys` | `number` | `49` | how many keys, black ones included |
| `showIntervals` | `boolean` | `false` | label notes with their interval instead of their name |
| `showCandidates` | `boolean` | `false` | outline notes outside the key and the shape that another shape of this chord has |

A white key is 48 px wide, so the default keyboard is about 1400 px; in a
narrower container it scrolls horizontally. Keep `state` identical between
renders when its content has not changed.

The keys have colours of their own, apart from the neck's palette and the
colour roles: `--piano-key`, `--piano-accent`, `--piano-metal`,
`--piano-edge`, `--piano-dark`, `--piano-rim` and `--piano-chip-backing`
(the dark ground under a faint label on a white key). Labels are the neck's
own, so they follow the neck's palette.

## The chord dial

```tsx
import { ChordDial } from "@patryk/instrument/dial";
```

A dial for choosing a chord. Turning the inner ring changes the key. The
pointer picks the mode. The chips around the dial are the chords of that key
and mode; pressing one picks it. A switch beside the dial adds the borrowed
chords.

| Prop | Type | Default | |
|---|---|---|---|
| `musicKey` | `UnifiedMusicKeysDataKey \| null` | — **required** | the key the ring shows |
| `mode` | `DiatonicMode` | — **required** | `"ionian"` … `"locrian"` |
| `showDiatonicModes` | `boolean` | `false` | offer all seven modes; `false` offers major and minor only |
| `selectedChord` | `BaseChordDataKey \| null` | `null` | the saved chord; its chip is ringed, see below |
| `language` | `Language` | `"en"` | |
| `events` | `ChordDialEvents` | none | |

```ts
interface ChordDialEvents {
  onChordPick?: (pick: ChordDialPick) => void; // { musicKey, baseChordKey, mode }
  onChordPreview?: (pick: ChordDialPick | null) => void;
  onModeChange?: (mode: DiatonicMode) => void;
  onFaceGrab?: (event: React.PointerEvent<HTMLDivElement>) => void;
}
```

- **Picking a chord.** A pick does not choose a shape. Pair it with
  `getDefaultShapeSelection(pick.musicKey, pick.baseChordKey)`, as in the
  [quick start](#quick-start), and let the user change the shape afterwards.
- **The centre.** It names the scale with its root, as the note ring spells it
  ("C Major", "D Mixolydian"); a long name takes two lines within the same
  button. The black pointer beside it picks the mode, and is caught a little
  beyond what is drawn.
- **Previewing a chord.** `onChordPreview` reports the chord under the pointer
  or under keyboard focus, in the same shape as a pick, and `null` when it is
  left. Show it without saving it. It fires from the event itself, so a board
  or piano driven from it changes in the next frame. A touch screen has no
  hover and reports nothing.
- **Marking the saved chord.** Pass `selectedChord` and, when the dial opens,
  that chord's chip carries a ring. The ring is shown only while the note ring
  stands on `musicKey`, and not while a chip is hovered and the chips show its
  intervals. A borrowed chord is ringed only with the borrowed chords switched
  on. `--chord-dial-chip-selected` colours the ring; unset, it takes the chip's
  own role colour.
- **Moving the dial.** The dial never moves itself and does not know where it
  is. Pass `onFaceGrab` to let the user move it by its face: the large ribbed
  disc with the grooves.
  - **What reports.** It fires on a primary-button `pointerdown` whose target
    is the face itself; the grooves let presses through, so they count.
  - **What does not.** Never a chip, the note ring or a note, the mode
    pointer, the hub or the borrowed switch. The corners outside the circle do
    not report either. While chips slide into place they ignore presses, and a
    press there lands on the face.
  - **The project's part.** Moving the dial, keeping it on screen and storing
    its position are the project's. So are `preventDefault` and
    `stopPropagation`: the package calls neither. Typically: remember the
    pointer's offset, follow `pointermove` on `window` until `pointerup` or
    `pointercancel`, and apply a transform to an element around the dial.
    `apps/playground` does exactly that (`useDialDrag`).
  - **With a handler.** The face shows `cursor: grab`, then `grabbing` while
    held, and takes `touch-action: none`, so a touch on the dial does not
    scroll the page. The controls keep their own cursors.
  - **Without a handler.** Nothing changes in how the dial looks or behaves.
- **Size.** The dial is `min(360px, <share> of the viewport width)`. Reserve
  `DIAL_MAX_SIZE` (from `/dialFootprint`) plus its padding if the layout must
  not shift while the dial loads.
- **Entrance animation.** The dial settles in, the pointer and ring turn, the
  hub presses and the lamps flicker on. This plays **once per page load**, on
  the first dial that mounts. A later open shows the dial at rest; a reload
  plays it again. It is skipped entirely under `prefers-reduced-motion`.

## The shape picker

```tsx
import { ShapePicker } from "@patryk/instrument/dial";
```

The list of shapes that fit a chord. The board's shape selector shows this same
list in a dialog. Use it directly to place the list in the project's own panel
or popover.

| Prop | Type | Default | |
|---|---|---|---|
| `musicKey` | `UnifiedMusicKeysDataKey \| null` | — **required** | |
| `baseChordKey` | `BaseChordDataKey \| null` | — **required** | |
| `selected` | `ShapePick \| null` | — **required** | the option shown as chosen |
| `aggregateDuplicates` | `boolean` | `false` | merge options that produce the same notes into one row |
| `surface` | `boolean` | `true` | `false` draws the list alone: no background, padding, corners or shadow, for a host that has its own panel |
| `showTitle` | `boolean` | `true` | `false` leaves the heading out, for a host that already titles the panel |
| `language` | `Language` | `"en"` | |
| `onShapePick` | `(pick: ShapePick) => void` | none | |
| `onShapePreview` | `(pick: ShapePick \| null) => void` | none | see below |

`ShapePick` is `{ shapeKey: GuitarShapeDataKey, offset: number }`. The offset
is the `semitoneOffsetFromMajorRoot` to store in the shape state.

With `onShapePreview` the list reports the shape under the pointer or under
keyboard focus, and `null` when it is left. The rows then also take focus with
Tab and are picked with Enter or Space. A touch screen reports nothing on
hover.

The rows can be drawn as separate keys, for instance on glass. Set these on an
element around the picker; unset, the list looks as described above.

| Property | |
|---|---|
| `--shape-picker-item-background` | a row |
| `--shape-picker-item-hover-background` | the row under the pointer |
| `--shape-picker-item-selected-background` | the chosen row, hovered or not |
| `--shape-picker-item-foreground` | a row's text |
| `--shape-picker-item-radius` | a row's corners |
| `--shape-picker-item-shadow` | a row's shadow |
| `--shape-picker-gap` | the space between rows, and around the list so shadows are not cut |
| `--shape-picker-max-height` | the list's height before it scrolls, `600px` |

## Language

`Language` is `"en" | "pl"`. Each component takes `language` and carries its
own dictionary. A project only says which language; it never supplies strings.
Data keys never change with the language; only displayed names do.

## Look

The look follows one rule: one light from the top left. Every control is a
real object with a lit edge, a shaded edge and a body. See
[docs/design-language.md](../../docs/design-language.md).

### What the project must provide

- **The font.** The package draws in **IBM Plex Sans** (`FONT_FAMILY` in
  `/ui`) unless the project names its own, so that the whole page speaks in
  one typeface. Set `--fretboard-font` (`FONT_PROPERTY` in `/ui`) on `:root`
  to a `font-family` list:

  ```css
  :root {
    --fretboard-font: "Roboto", sans-serif;
  }
  ```

  The property inherits into every element of the package, a shadow root and
  the shape selector's dialog included. Unset, the package falls back to
  `"IBM Plex Sans", sans-serif`.

  Either way the package never fetches a font: register the one it draws in
  on the document yourself. IBM Plex Sans has to be provided only by a
  project that does not set its own font. The original app links it from
  Google Fonts in `index.html`. A Chrome extension must ship the files:
  Chrome ignores `@font-face` declared inside a shadow root, and a page's CSP
  may block Google.

  The package uses the weights 300 (chord chips, the hub's mode name), 400,
  500 (the shape picker's title), 700 (note labels, the note count)
  and 900 (warning badges). Bring those faces, or a variable font covering
  them. A missing face does not break the layout, but it changes the look:
  the browser draws 300 and 500 with the nearest face it has, usually 400,
  and fakes 700 and 900 by thickening the 400 strokes. Roboto with all its
  weights was checked against the playground: nothing is cut or shifts. With
  only Roboto 400 the light chip labels come out heavier, the shape list's
  title lighter, and the bold labels synthesised.
- **The elevation shadows** (below), if the elements should stand above the
  page.
- **A dark page.** The package is drawn for a dark surface
  (`color-scheme: dark`).

Everything else the package brings scoped to its own root elements: its CSS
variables, a box-sizing reset and its font stack. Nothing is written to `:root`
or `body`, and nothing leaks into the page.

### Colours

The dial, the shape picker, the shape selector and the neck's labels choose
colours by **role**. A project may give any role its own value:

```css
.my-dial {
  --instrument-color-role-tonic: #e5484d;
  --instrument-color-background: #221c1a;
}
```

- **Scope.** Set a property on `:root` for the whole page, or on any element
  to repaint only what is beneath it. A wrapper around the dial repaints the
  dial and leaves the neck alone.
- **The shape dialog.** It is portalled out of the board, so on opening it
  takes over the values in force at the selector button (colours, font and
  elevations). Wrapping the board is enough; nothing has to be set on `body`.
- **Shadow DOM.** Works the same inside a shadow root.
- **Derived shades.** Surfaces, borders, hover states and the bright cores of
  the lamps are mixed from these values, so they follow.
- **Names.** Exported typed as `COLOR_PROPERTY` from `/ui`
  (`COLOR_PROPERTY.roleTonic`).
- **Not covered.** The neck has its own palette
  ([Fretboard palette](#fretboard-palette)). Black and white, used for shade
  and highlight, are fixed. The raw colour steps (`--c-*`) are private.

**Roles that must stay distinguishable**, because the colour alone carries the
meaning:

- `role-tonic`, `role-subdominant`, `role-dominant` from one another;
  `role-tonic` and `role-dominant` also mark the two chords of a run;
- `tone-perfect`, `tone-guide`, `tone-color`, `tone-avoid` from one another;
- and `foreground` / `muted-foreground` against `background`, at WCAG AA
  contrast.

| Property | Used for | Default |
|---|---|---|
| `--instrument-color-background` | the ground of panels, the dial and the dialog | neutral 900, `oklch(0.216 0 0)` |
| `--instrument-color-background-strong` | a stronger ground | neutral 900 |
| `--instrument-color-sheet` | sheet surfaces | neutral 900 |
| `--instrument-color-foreground` | text, and what surfaces, edges and highlights are mixed from | neutral 50, `oklch(0.970 0 0)` |
| `--instrument-color-muted-foreground` | secondary text | neutral 200, `oklch(0.802 0 0)` |
| `--instrument-color-void` | the darkest tone: grooves, wells, the dialog's scrim | neutral 950, `oklch(0.132 0 0)` |
| `--instrument-color-role-tonic` | tonic chords; the first chord of a two-chord run | blue, `oklch(0.812 0.150 225)` |
| `--instrument-color-role-subdominant` | subdominant chords | green, `oklch(0.825 0.150 162)` |
| `--instrument-color-role-dominant` | dominant chords; the second chord of a run | red, `oklch(0.720 0.245 25.5)` |
| `--instrument-color-tone-perfect` | root and perfect consonances | white |
| `--instrument-color-tone-guide` | guide tones (3 and 7) | amber, `oklch(0.812 0.176 70)` |
| `--instrument-color-tone-color` | colour tones | violet, `oklch(0.745 0.145 305)` |
| `--instrument-color-tone-avoid` | avoid notes | red, `oklch(0.678 0.210 26.4)` |
| `--instrument-color-primary` | the focus ring | rust, `oklch(0.679 0.215 39.4)` |
| `--instrument-color-secondary` | secondary accent | dark rust, `oklch(0.461 0.104 48)` |
| `--instrument-color-brand` | the accent of an active or emphasised control | amber, `oklch(0.812 0.176 70)` |
| `--instrument-color-brand-active` | the accent while active | light amber, `oklch(0.868 0.152 76)` |
| `--instrument-color-led` | lamps and the lit top edge of a control | pale amber, `oklch(0.813 0.073 70.2)` |
| `--instrument-color-hover-glow` | the edge of a hovered control | rust, `oklch(0.621 0.140 45.3)` |
| `--instrument-color-ember` | the lit edge of an ember surface | ember, `oklch(0.546 0.184 32.3)` |
| `--instrument-color-ember-dark` | the unlit fill | ember, `oklch(0.179 0.036 39.9)` |
| `--instrument-color-ember-hot` | the hottest point of a glow | ember, `oklch(0.934 0.044 63.5)` |
| `--instrument-color-ember-glow` | the glow itself | ember, `oklch(0.640 0.196 34.1)` |
| `--instrument-color-warn` | warnings, and the avoid notes' tint on the neck's labels | red, `oklch(0.678 0.210 26.4)` |
| `--instrument-color-warn-foreground` | text on `warn` | pale red, `oklch(0.874 0.046 20.4)` |
| `--instrument-color-caution` | the warning badges of the shape list | amber, `oklch(0.812 0.176 70)` |
| `--instrument-color-caution-foreground` | text on `caution` | neutral 950 |
| `--instrument-color-info` | information | teal, `oklch(0.624 0.106 195.7)` |
| `--instrument-color-info-foreground` | text on `info` | pale teal, `oklch(0.977 0.006 195.5)` |
| `--instrument-color-base-chord` | the base chord's mark | blue, `oklch(0.650 0.140 253)` |

### Elevation shadows

The package casts **no shadow onto the page**. How high an element stands over
the page belongs to the project that places it, so the project can match it to
its own shadow scale.

Each element that stands on the page reads its cast shadow from a CSS custom
property. When the property is unset, the element casts no shadow.

| Property | Element |
|---|---|
| `--fretboard-elevation` | the neck |
| `--piano-elevation` | the piano |
| `--chord-dial-elevation` | the dial |
| `--chord-dial-switch-elevation` | the borrowed-chords switch beside the dial |
| `--shape-picker-elevation` | the shape picker's panel |
| `--shape-selector-elevation` | the shape selector button, at rest |
| `--shape-selector-pressed-elevation` | the shape selector button, pressed |

The values are `box-shadow` lists. Set them on `:root`, or on an element
above the ones they are for. Custom properties
inherit through a shadow root and into a dialog portalled to `body`, so one
declaration covers every case. The names are `ELEVATION_PROPERTY` in `/ui`.

The values the original app uses:

```css
:root {
  --shadow-cast: oklch(0 0 0 / 0.85);
  --shadow-contact: oklch(0 0 0 / 0.65);
  --shadow-floating:
    18px 40px 38px -14px var(--shadow-cast),
    12px 18px 26px -8px var(--shadow-contact),
    0 4px 8px var(--shadow-contact),
    -8px -17px 30px -6px var(--shadow-contact);

  --fretboard-elevation:
    10px 22px 18px -8px hsl(0 0% 0% / 0.95),
    10px 10px 18px -4px hsl(0 0% 0% / 0.8),
    0 3px 6px hsl(0 0% 0% / 0.75);
  --chord-dial-elevation: var(--shadow-floating);
  --chord-dial-switch-elevation: var(--shadow-floating);
  --shape-picker-elevation: var(--shadow-floating);
  --shape-selector-elevation:
    0 14px 20px -6px var(--shadow-cast),
    0 3px 8px var(--shadow-contact),
    -3px -5px 10px -7px var(--shadow-contact);
  --shape-selector-pressed-elevation:
    0 6px 10px -6px var(--shadow-cast),
    0 1px 3px var(--shadow-contact);
}
```

The shading that gives an object its shape stays in the package: inset edges,
the dial's grooves, the hub and the chips standing on the dial. Those are
shadows inside the object, not cast over the page.

### The dial's plate

The plate of the chord dial is knurled metal. A project that wants another
material replaces it with these custom properties, set like the elevation
shadows above.

| Property | Value | Unset |
|---|---|---|
| `--chord-dial-plate` | a `background` | the knurled metal |
| `--chord-dial-plate-backdrop` | a `backdrop-filter`, for a translucent plate | `none` |
| `--chord-dial-chip-base` | a colour under the glass of the chord chips | `transparent` |
| `--chord-dial-note-ring` | a `background` for the turning ring of note names | the knurled ring |
| `--chord-dial-note-ring-backdrop` | a `backdrop-filter`, for a translucent ring | `none` |

### The dial's keys and size

`chipRole="rim"` on `ChordDial` shows each chord's function as a ring on the
chip instead of the light behind its glass. `"glow"` is the default.

| Property | Value | Unset |
|---|---|---|
| `--chord-dial-size` | the dial's diameter, a length | `min(360px, 88vw)` |
| `--chord-dial-note-size` | a `font-size` for the note names | 0.031 of the diameter |
| `--chord-dial-note-background` | a `background` for a note's disc | dark |
| `--chord-dial-note-foreground` | the colour of a note's name | a muted light |
| `--chord-dial-note-shadow` | a `box-shadow` list for a note's disc | a recess |
| `--chord-dial-note-root-background` | a `background` for the key's note | light |
| `--chord-dial-note-root-foreground` | the colour of the key note's name | dark |
| `--chord-dial-note-root-shadow` | a `box-shadow` list for the key's note | a recess |
| `--chord-dial-chip-foreground` | the colour of a chip's text | the foreground |
| `--chord-dial-chip-hover` | a `filter` on the chip under the pointer | `none` |
| `--chord-dial-chip-pressed` | a `filter` on a pressed chip | a brightening, on touch only |

The ring takes the role colours, `--instrument-color-role-*`.

### The lobed plate

`plateShape="lobed"` on `ChordDial` draws the plate with an outline of its own,
which the chord chips peek out of by a thirtieth of their size; the plate
swells around each one. `"round"`, the default, draws none of this. The
outline is a circle of 0.462 of the dial's size, with a lobe of radius 0.103 on
each chip, centred on the chip. A
lobed plate has no rim shadows and no elevation.

| Property | Value | Unset |
|---|---|---|
| `--chord-dial-plate-outline` | the colour of the line around a lobed plate | a faint light |

`--chord-dial-plate` and `--chord-dial-plate-backdrop` fill it too.

### The position markers

The strip under the neck is the window's handle: its two end markers stretch
it and the ones between drag it whole, which on a phone is left to scrolling.
The cursor says so, and grips appear while the pointer is over the strip or a
drag is on. A locked range and a board with positions show
neither.

#### Pucks on glass

`positionStrip="pucks"` puts every name on a round puck, presses a dimple where
a dot stood and lays them on a narrow plate that widens around each puck.
`"flat"`, the default, draws none of this.

| Property | Value | Unset |
|---|---|---|
| `--fretboard-markers-plate` | a `background` | a faint glass |
| `--fretboard-markers-plate-backdrop` | a `backdrop-filter` | `none` |
| `--fretboard-markers-plate-outline` | the colour of the line around the plate | a faint light |
| `--fretboard-markers-puck` | a `background` | dark metal |
| `--fretboard-markers-dimple` | a `background` | a dark hollow |
| `--fretboard-markers-foreground` | the colour of the names | white |
| `--fretboard-markers-rest-opacity` | the `opacity` of a name outside the range | `0.75` |
| `--fretboard-markers-puck-rest-opacity` | the `opacity` of a puck outside the range | `0.4` |
| `--fretboard-markers-grip` | the colour of the grips | the foreground |
| `--fretboard-markers-grip-base` | the colour of the solid key under each grip | dark metal |

#### A plate under the range only

`rangePlate`, on a strip of pucks, draws the plate from the first cell of the
range to its last, ending round the outline of the end pucks, and nowhere else.
While the pointer is over the strip or a drag is on, each end of the plate
reaches out to the edge of its cell and thickens into a handle, coloured by
`--fretboard-markers-grip`. The whole end cell takes the resize cursor. There
are no separate grips; a locked range shows no handles.

#### Their plate, on the flat strip

The note names and dots under the neck stand on nothing by default. These
custom properties put a plate behind them and recolour them at rest.

| Property | Value | Unset |
|---|---|---|
| `--fretboard-markers-plate` | a `background` | no plate |
| `--fretboard-markers-plate-backdrop` | a `backdrop-filter` | `none` |
| `--fretboard-markers-plate-edge` | a `box-shadow` list | `none` |
| `--fretboard-markers-foreground` | the colour of the names and dots | the inherited one |
| `--fretboard-markers-rest-opacity` | the `opacity` of a name or dot outside the range | `0.2` |

### Sliding the neck and the strip in

A project that animates the board's arrival can move the neck and the position
strip apart. Set these on an element around the board; unset, nothing moves.

| Property | Value | Unset |
|---|---|---|
| `--fretboard-board-animation` | an `animation` for the fret numbers and the neck, as one pane | `none` |
| `--fretboard-board-transform-origin` | that pane's `transform-origin` | `50% 50%` |
| `--fretboard-strip-animation` | an `animation` for the position strip with its glass and grips | `none` |

- Declare the `@keyframes` in the same document or shadow root as the board.
- The board sits in a horizontally scrolling box, which clips whatever leaves it.
- While an ancestor's `opacity` is animated, glass inside it blurs nothing. Use
  `animation-fill-mode: backwards`, not `forwards` or `both`, so that the glass
  comes back when the animation ends.
- Animate the arrival only. Notes and shapes must appear at once.

### Reaching the parts

Style and hit-test these parts by their attributes. How the elements nest
around them is not part of the public surface.

| Attribute | Part |
|---|---|
| `data-fb-numbers` | the fret numbers row |
| `data-fb-neck` | the neck: the wood, strings and notes |
| `data-fb-strip` | the position strip with its glass and grips |

`--fretboard-numbers-visibility`, set on an element around the board, is the
`visibility` of the fret numbers row; unset, the row is visible with its board.
The row keeps its place when hidden.

### Fretboard palette

The neck has a palette of its own, separate from the rest of the design base.
Override any part of it with `theme`, a partial copy of the palette:

```tsx
<GuitarFretboard theme={{ instrument: color.info, wood: { base: color.secondary } }} … />
```

| Group | Keys |
|---|---|
| top level | `instrument` (the note colour), `string` |
| `wood` | `base`, `headstock`, `headstockFade`, `sheenLow`, `sheenMid`, `sheenHigh`, `sheenEdge`, `crownSheen` |
| `fret` | `top`, `high`, `rim`, `midHigh`, `mid`, `midLow`, `low`, `shadow`, `shadowDeep`, `base` |
| `nut` | `highlight`, `mid` |
| `neutral` | `muted` |
| `sheen` | `warm`, `bright`, `brightSoft`, `nut` |
| `marker` | `surface`, `border`, `innerShadow`, `innerLight`, `innerGlow`, `rim` |
| `finger` | `body`, `edge`, `nail`, `cast` |
| `dot` | `mid`, `border` |
| `boxMarker` | `glowHot`, `glowSoft` |
| `shared` | `foreground`, `white`, `background`, `accent`, `warn`, `shine`, `shineGlow` |

- **CSS variables.** Each key is also a CSS custom property named
  `--fretboard-<group>-<key>` in kebab case, for example
  `--fretboard-wood-base` or `--fretboard-instrument`. Set them in a stylesheet
  instead of passing `theme`.
- **Defaults.** Keys left out keep their default.
- **Typing.** The type is `FretboardTheme`.

### Wood texture

`woodTexture` is the URL of an image laid over the wood. When omitted, the
package's own texture is used: `DEFAULT_WOOD_TEXTURE`, bundled as an asset.

Pass a URL whenever a relative asset path would resolve against the wrong
origin. Inside a browser extension's content script, for example, pass
`chrome.runtime.getURL("wood.webp")` and list the file in
`web_accessible_resources`.

### Stacking

The shape selector's dialog uses `zIndex.dialogOverlay` (600) and
`zIndex.dialog` (601) from `/ui`. A project's own layers that must cover it
need a higher `z-index`.

## Shadow DOM

Everything works inside a shadow root (it is how YouTube Loop will embed it).
Point styled-components at the root, and render into it:

```tsx
import { createPortal } from "react-dom";
import { StyleSheetManager } from "styled-components";

createPortal(
  <StyleSheetManager target={shadowRoot}>
    <GuitarFretboard … />
  </StyleSheetManager>,
  shadowRoot,
);
```

- **Dialogs.** The shape selector's dialog opens inside the same shadow root,
  so it keeps its styles.
- **What you provide.** Register the font on the document, not inside the
  root, and set `--fretboard-font` and the
  [elevation properties](#elevation-shadows) on `:root`; all of them reach
  inside.
- **Proof.** `apps/playground` renders the board both ways and checks that the
  two match pixel for pixel.

## Music theory

```ts
import { … } from "@patryk/instrument/theory";
```

The hand-curated music knowledge base, and the functions over it. A mistake
here is a music theory bug everywhere, so the data is only ever read.

| Data | |
|---|---|
| `UNIFIED_MUSIC_KEYS` | the twelve keys, by `UnifiedMusicKeysDataKey` |
| `BASE_CHORDS` | the chord functions, by `BaseChordDataKey`; `semitoneOffsetFromMajorRoot` places each in the key |
| `GUITAR_SHAPES` | arpeggios, pentatonics, modes and scales, by `GuitarShapeDataKey`; each lists which chords it fits and at which offsets |
| `SCALE_SEMITONE_TEMPLATES` | the scale templates |
| `BOX_POSITIONS` | the twelve box positions, one per chromatic root (not the five CAGED shapes) |
| `CAGED_BASE_CHORDS_SHAPES` | CAGED chord shapes |
| `NOTES_SHARP`, `NOTES_FLAT` | the twelve note names |
| `INTERVAL_SEMITONES` constants | `_1`, `_m2`, `_M2` … `_M7`, `_m9`, `_M9` |

| Function | |
|---|---|
| `getNotes({ firstNote, firstOctave, length })` | the one way to generate notes; returns `NoteObject[]` (`sharpNoteName`, `flatNoteName`, `octaveNumber`, `isEnharmonic`, `noteId`). A `NoteId` is `"C#-2"` |
| `getDefaultShapeSelection(key, chord)` | the default shape and offset for a chord |
| `getSortedShapeOptions(key, chord)` | every shape option for a chord, in display order |
| `getAvailableShapesForChord(chord)` | every `{ guitarShapeDataKey, semitoneOffsetFromMajorRoot }` that fits a chord |
| `getShapePitchClasses`, `getAvailableShapePitchClasses` | the pitch classes of a shape, and of every shape a chord allows |
| `getGuitarShapeName({ guitarShapeDataKey, unifiedMusicKeysDataKey, semitoneOffsetFromMajorRoot })` | `{ guitarShapeNoteName, guitarShapeLabel, guitarShapeType }`, e.g. `C` + `M7 Arp` |
| `getBaseChordName`, `getBaseChordRoleNumName` | a chord's displayed name and roman numeral |
| `getChordRole(chord, mode)` | a chord's harmonic role: tonic, subdominant or dominant |
| `getNoteRole(chord, semitoneFromChordRoot)` | a note's role over a chord: `perfectConsonance`, `guideTone`, `color` or `warn` |
| `getChordStack(scaleTemplate, size)` | the semitones of a chord stacked in thirds inside a scale |
| `getEnharmonicNoteName(note, key)` | the spelling a key prefers |
| `resolveTargetSharpNoteNames(key, chord, shape, offset, indices)` | the names of the chord tones at the given indices |
| `toggleShapeNote(state, pitchClass, "enable" \| "disable")` | the shape keys and custom set after the change, or `null` for an incomplete state |
| `toggleTargetNote(state, indices \| undefined, sharpNoteName)` | the new target indices, or `null` when the note cannot be a target |
| `toggleTargetIndex(indices \| undefined, position)` | the same switch by position in the chord |
| `resolveTargetNoteEligibility(key, chord, shape, offset, sharpNoteName)` | `{ position, isEligible, reason }` |
| `matchShapeByPitchClasses(key, chord, pitchClasses)` | the catalogue shape with exactly these notes, or `null` |
| `MODE_ORDER`, `MAJOR_MODE`, `MINOR_MODE`, `modeDisplayName`, `isBasicMode`, `getModeRootOffset` | the diatonic modes |
| `mod12` | a modulo that stays positive |

The fretboard entry adds the grid functions behind the board:

| Function | |
|---|---|
| `computeBrickGrid(state)` | the full `GeneratedShape[][]` (strings × frets) for a shape state; each cell has `isShapeNote`, `intervalName` and `coordinate` |
| `resolveBaseChordShapes`, `getBaseChordCellKeys`, `resolveAbsoluteFrets` | the chord shape's cells on the neck |
| `noteBufferPayload` | a controller payload (see [The controller](#the-controller)) |
| `STRINGS_CONFIG`, `stringIndexes`, `numberOfFrets` | the tuning (standard, high E first) and the neck's size |

## The design base

```ts
import { … } from "@patryk/instrument/ui";
```

The tokens and pieces the package draws with. A project may draw its own UI
with them to look like the package.

- **Raw colours.** Use `color.*`; never write raw colour values.
- **`color.*`** — semantic colour roles, all `var(--…)` references: `bg`,
  `surface`, `fg`, `fgMuted`, `border`, `brand`, `warn`, `info`, `focusRing`,
  `shadowCast`, `shadowContact`, `scrim` and more.
- **`ember.*`** — the lit, glowing colours.
- **Scales**:
  - `space._1` … (4, 8, 12, 16, 24, 32, 48, 64 px)
  - `font`, `radius`, `element` heights
  - `duration`, `ease`, `zIndex`, `breakPoint`
- **Materials and mixins**:
  - `packageRoot` — the scoped variables and reset, for a project element that
    hosts package styling
  - `raisedRim`, `recessedRim`
  - `HAIRLINE_TOP_SHADOW`, `customScrollbar`
  - `stillWhenReducedMotion`, `settleFrames` and the other animations
- **Colour inputs** — `COLOR_PROPERTY` (see [Colours](#colours)).
- **Elevation** — `ELEVATION_PROPERTY` and `elevation(name)` (see
  [Elevation shadows](#elevation-shadows)).
- **Font** — `FONT_FAMILY`, the default typeface, and `FONT_PROPERTY`, the
  custom property that replaces it (see
  [What the project must provide](#what-the-project-must-provide)).
- **Components and hooks**:
  - `Led`, `WarningMark`, `PickerPopover`
  - `useMediaQuery`, `useHorizontalScroll`, `useDoubleTapOrHold`,
    `usePersistentBoolean`, `useDevicePixelGrid`, `useSegmentRangeDrag`
- **The CSS variables themselves** — `PACKAGE_VARIABLES`.

## Testing

- **Media queries.** The board reads media queries. In jsdom, stub them:

  ```ts
  import { stubMatchMedia } from "@patryk/instrument/testing";

  const media = stubMatchMedia({ "(max-width: 767px)": true });
  media.set("(max-width: 767px)", false); // fires the listeners
  media.restore();
  ```

- **Stubbing the dial.** In a test that does not need the real dial, stub
  `@patryk/instrument/dial` with `vi.mock`. Loading it is the slowest part of a
  test that renders it.

## Behaviour worth knowing

- **Instant shape changes.** A new shape appears on the neck in the same frame
  it is passed in. During playback, use the controller's `prepare` / `reveal`
  to keep it that way.
- **Who owns the range.** On a phone the board may shrink the window to the
  screen (`onRangeChange(…, "fit")`). A project that ignores the event keeps a
  window wider than the screen. Treat `"fit"` differently from `"user"` if the
  user's own moves mean something to you.
- **No state of its own.** There is no global store and no singleton, except
  the dial's once-per-page entrance flag. Two boards on one page each need
  their own controller.

## Developing the package

- **Where to work.** The package's workbench is `apps/playground` (`pnpm
  playground`, port 5190). There, the board, the dial and the picker are wired
  together with an event log, and fixed scenes live under `?scene=…`.
- **Screenshot tests.** `pnpm screens` compares the scenes with approved
  screenshots, pixel for pixel. An intended change of look is accepted with
  `pnpm screens:approve`.
- **Decisions.** The plan and every decision behind the package (`D-…`) are in
  [docs/fretboard-package.md](../../docs/fretboard-package.md).
- **Conventions.** The project's conventions apply here too; see the root
  `CLAUDE.md`.
