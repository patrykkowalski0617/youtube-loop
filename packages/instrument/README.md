# @patryk/instrument

A guitar fretboard, a piano and a chord dial for React, together with the music
knowledge base they are built on. YouTube Loop is its only user; the package
lives in this repository and follows the same checks as `src`.

The package draws things and reports gestures. It does not play sound, keep
state or decide anything about the page around it. Every component is
controlled: it shows what it is given and nothing changes until a new value is
passed back.

Props and functions are described by their types. This file holds what the types
cannot say.

## Entries

Import only from these. Anything deeper is internal.

| Entry                              | What it holds                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------- |
| `@patryk/instrument/fretboard`     | `GuitarFretboard`, `createFretboardController` and the functions over its cells          |
| `@patryk/instrument/piano`         | `Piano`                                                                                  |
| `@patryk/instrument/dial`          | `ChordDial`                                                                              |
| `@patryk/instrument/dialFootprint` | `DIAL_MAX_SIZE` alone, so a layout can reserve the dial's space without loading the dial |
| `@patryk/instrument/theory`        | the music knowledge base and the functions over it                                       |

Inside the package, modules reach each other through the subpath imports
(`#data`, `#utils`, `#components/...`) declared in its `package.json`.

An export that nothing outside its file uses fails `npm run deadcode`, also when
an entry lists it.

## The fretboard

A 25-column neck (the open string plus 24 frets) with six strings and the
position strip beneath it. It is `FRETBOARD_WIDTH` wide and scrolls horizontally
in a narrower container.

Objects and arrays passed as props keep their identity between renders while
their content has not changed: the board memoizes on them. `events` is the
exception, it may be a fresh object every render.

### Shape state

```ts
interface FretboardShapeState {
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null; // the key: "C" … "B"
  baseChordDataKey: BaseChordDataKey | null; // the chord function: "BaseChord1" …
  guitarShapeDataKey: GuitarShapeDataKey | null; // the shape: "M7", "minor_pent", "dorian" …
  semitoneOffsetFromMajorRoot: number | null; // where the shape is rooted, in semitones from the key's major root
  customShapePitchClasses?: number[] | null; // a hand-made shape instead of a catalogue one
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
  - `getAvailableShapesForChord(chord)` lists all of them.
- **Stable keys.** Data keys are permanent. A displayed name may change; a key
  never does. That makes them safe to store.
- **Custom shapes.** `customShapePitchClasses` (0–11, relative to C) replaces
  the catalogue shape's notes.

### Ranges

`SegmentRange` is `{ start, end }` in fret indices from `0` (the open string)
to `24`. **`start` is inclusive and `end` is exclusive**: `{ start: 3, end: 8 }`
covers frets 3–7. The smallest useful window is four frets
(`MIN_FRET_RANGE_SPAN`).

The board takes the window as one, two or three values:

| Prop          | Meaning                                                     |
| ------------- | ----------------------------------------------------------- |
| `range`       | what was asked for: the user's drag, a scroll, a key change |
| `shownRange`  | what the neck shows, if the project corrected `range`       |
| `playedRange` | what an exercise plays, if that differs again               |

A project with no correction of its own passes `range` alone. The other two
exist for projects that widen or narrow the window themselves.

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

| Prop               | Effect                                                                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visibleStrings`   | indices of the strings in play, `0` being the high E and `5` the low E. Strings outside the list are drawn as out of play; the user can drag across the strings to change it (`onVisibleStringsChange`) |
| `showIntervals`    | label notes with their interval (`1`, `3`, `b7` …) instead of their note name                                                                                                                           |
| `isPlaying`        | playback is running: the neck keeps the shape it had and the editing gestures are off                                                                                                                   |
| `editable`         | `false` hides candidates, border cells and the repeated-note warning, for a board the user only reads                                                                                                   |
| `shapeHidden`      | hide the shape notes; marks stay. For blind exercises                                                                                                                                                   |
| `fingeringVariant` | `null` shows every fingering in the window; a number hides the alternate fingerings except that one                                                                                                     |
| `noteEditing`      | the cells' gestures fire and the cursor shows it. See `onNoteToggle` / `onTargetToggle`                                                                                                                 |

### Marks

Everything an exercise or a player paints over the shape. Every field is
optional.

| Field           | Type                |                                                              |
| --------------- | ------------------- | ------------------------------------------------------------ |
| `paint`         | `Paint`             | the cells to frame in colour, see [Paint](#paint)            |
| `lockedNoteIds` | `readonly string[]` | notes held lit, as `NoteId`s (`"C#-3"`)                      |
| `hoverNoteId`   | `string \| null`    | the note lit as hovered, usually fed back from `onNoteHover` |

`FretboardCoordinate` is `[string, fret]`.

#### Paint

`Paint` is a `ReadonlyMap<string, CellPaint>`. The key is `"string-fret"`, e.g.
`"2-7"`. A painted cell is drawn even where the shape shows nothing. The board
does not decide what deserves a frame; the project does.

```ts
interface CellPaint {
  tone: NoteTone;
  second?: NoteTone; // splits the frame in two halves
  arrow?: { tone: NoteTone; up: boolean }; // drawn on a split frame only
}
```

`NoteTone` is `"start"`, `"target"`, `"chordA"`, `"chordB"`, `"chordABoundary"`
or `"chordBBoundary"`. `chordA` and `chordB` are drawn without a glow. With an
`arrow`, its tone takes the upper half when it points up and the lower half when
it points down.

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
}

interface FretboardNote {
  coordinate: FretboardCoordinate;
  noteId: string; // "C#-3"
  sharpNoteName: SharpNoteName | null;
  pitchClass: number | null; // 0–11
}
```

Every callback is optional. The board wraps the object once and always calls
the latest one. Passing fresh arrow functions on every render costs nothing,
and no effect re-subscribes.

| Event                    | Fires when                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onRangeChange`          | the window should move. `cause` says why: `"user"` for a marker drag or a scroll, `"fit"` when the board had to shrink the window to the screen. Pass the range back as `range` |
| `onMaxSpanChange`        | the number of frets that fit the screen changed (see `maxSpan`)                                                                                                                 |
| `onVisibleStringsChange` | the user dragged across the strings                                                                                                                                             |
| `onNoteHover`            | the pointer entered a note, or left (`null`)                                                                                                                                    |
| `onNotePress`            | any press on a note                                                                                                                                                             |
| `onNoteToggle`           | with `noteEditing`: a single tap asks to switch the note on or off                                                                                                              |
| `onTargetToggle`         | with `noteEditing`: a double tap or a hold asks to make the note a target, or stop                                                                                              |
| `onPositionPress`        | a navigator marker was pressed (see `positions`)                                                                                                                                |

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

`createFretboardController()` makes a small store, one per board, kept for the
board's lifetime. It carries what changes too often to go through React:
`play({ coordinate, tone })` lights the note being played, and
`play({ coordinate: null, tone: null })` clears it.

## The piano

A keyboard that shows the same state as the fretboard, from the same data.

| What                                | On the keys                               |
| ----------------------------------- | ----------------------------------------- |
| the base chord                      | the neck's chord marker, behind the label |
| a shape note                        | a solid label                             |
| a note of the key outside the shape | a faint label, as on the neck             |
| an avoid note                       | either label tinted red                   |
| a candidate (with `showCandidates`) | an empty outline                          |

Every octave is marked alike. The chord markers need only the key and the chord;
the labels need all four keys of the state.

## The chord dial

The dial shows a chord inside its key: the ring stands on the key, the chips
around it are the chords of that key and mode, and the chip of `chord` is lit
while `playing`. It is read, not operated; `onFaceGrab` reports a press on its
face so that the page can move it.

The dial settles in once per page load, on the first dial that mounts, and not
at all under `prefers-reduced-motion`.

## Language

`ChordDial` takes `language` (`"en" | "pl"`) and carries its own dictionary.
Data keys never change with the language.

## Look

Every value a page may set is a custom property. The names are constants, next
to what reads them:

| What                                   | Where                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| colours by role                        | `COLOR_PROPERTY` in `components/ui/tokens.ts`                                             |
| the font                               | `--fretboard-font`, in the same file                                                      |
| shadows cast on the page               | `ELEVATION_PROPERTY`, in the same file; unset, an element casts none                      |
| the dial's plate, ring, notes and size | `PLATE_PROPERTY`, `RING_PROPERTY`, `DIAL_PROPERTY` in `components/ChordDial/constants.ts` |
| the position strip                     | `MARKER_PROPERTY` in `BoxSystemMarkers/constants.ts`                                      |
| the neck's arrival                     | `ENTRANCE_PROPERTY` in `components/GuitarFretboard/constants.ts`                          |
| the neck's palette                     | `--fretboard-<group>-<key>`, one for each key of `guitarColor`; or the `theme` prop       |
| the piano                              | `components/Piano/constants.ts`                                                           |

- Set them on `:root` or on any element above the instrument. They reach into a
  shadow root.
- The tonic, subdominant and dominant colours must stay distinguishable from one
  another, and so must the four tones: there the colour alone carries the
  meaning.
- The package never fetches a font. Register it on the document, not inside a
  shadow root: Chrome ignores `@font-face` declared there.
- While an ancestor's `opacity` is animated, glass inside it blurs nothing. An
  arrival animation uses `animation-fill-mode: backwards`, so that the glass
  comes back when it ends. Only the arrival is animated: notes appear at once.
- A page may find the parts of the board by `data-fb-numbers`, `data-fb-neck` and
  `data-fb-strip`. How the elements nest around them is not to be relied on.

## Music theory

The knowledge base in `src/data` is curated by hand. A mistake there is a music
theory bug everywhere, so the data is only ever read.
