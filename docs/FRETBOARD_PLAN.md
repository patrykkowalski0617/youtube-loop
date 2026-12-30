# Fretboard window and timeline points

## Done (v3.8.0)

- A draggable window with a header at the top of the watch page
  (`src/components/FretboardWindow`). Its body is where the fretboard goes.
- Points on the video timeline (`VideoSettings.points`), added with the button
  in that header or with `P`. Playback reaching a point, or a click on its
  marker, makes it the active one (`activePointId`).
- `FretPoint.state` holds what a point shows: key, base chord, mode and shape.
  It is `null` until the pickers exist.

## Done (v3.10.0)

- `@patryk/instrument` is linked from the sibling Guitar Shape Lib workspace.
  `scripts/fretboardTypes.mjs` emits its declarations, so our stricter
  `tsconfig` checks against them and not against its sources.
- The fretboard, the chord dial and the shape picker each have a window of their
  own. `components/PackageSurface` points `styled-components` at the shadow root
  and turns the package's `rem` into pixels, because YouTube sets the root font
  size to 10px.
- A pick saves the state on the active point. Point changes share the undo
  history with fragments.

## Done (v3.12.1)

- The fretboard is bare and lies over the video, just under YouTube's header.
  It is appended to `body`, out of YouTube's layout, scrolls with the page and
  slides beneath the header.
- The package's elevation shadows are left unset and its shape selector is off:
  shapes are picked in their own window.
- The chord dial is bare and fixed at the bottom right.

## Next: the piano

The package is getting a piano. When it arrives:

- the taskbar gets a piano key next to the fretboard key;
- one instrument at a time: switching one on switches the other off;
- the piano is shown where the fretboard is now;
- the note name / interval switch drives it too.

## Open

| id   | what                                                    | why it matters here                                                                |
| ---- | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| FB8  | The dependency is a `file:` link to a sibling folder.   | `npm ci` in CI has no such folder, so the workflow fails after a push.             |
| FB9  | The package sizes text in `rem`.                        | The host converts the units. Its typeface is ours, set through `--fretboard-font`. |
| FB10 | The fret numbers are light text, meant for a dark page. | On YouTube's light theme they can barely be read.                                  |
