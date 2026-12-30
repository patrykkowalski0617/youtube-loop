# Fretboard window and timeline points

## Done (v3.8.0)

- A draggable window with a header at the top of the watch page
  (`src/components/FretboardWindow`). Its body is where the fretboard goes.
- Points on the video timeline (`VideoSettings.points`), added with the button
  in that header or with `P`. Playback reaching a point, or a click on its
  marker, makes it the active one (`activePointId`).
- `FretPoint.state` holds what a point shows: key, base chord, mode and shape.
  It is `null` until the pickers exist.

## Waiting for the package

The package is `@patryk/fretboard` in the Guitar Shape Lib workspace. Its state
arrives from two pickers: the chord dial (`onChordPick`: `musicKey`,
`baseChordKey`, `mode`) and the shape picker (`onShapePick`: `shapeKey`,
`offset`). `FretboardState` mirrors those two payloads.

What has to be settled when it is added, as read from the package on
2026-12-30 while it was still changing:

| id  | what                                                                              | why it matters here                                                                          |
| --- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| FB1 | It ships TypeScript sources with `#` subpath imports and is private and unpacked. | It has to be linked or packed, and Vite and `tsc` have to resolve it.                        |
| FB2 | It needs `styled-components` 6, which writes its styles to `document.head`.       | The window renders in a shadow root, so a `StyleSheetManager` has to point the styles there. |
| FB3 | Radix popovers and dialogs portal to `document.body` unless given a container.    | Same reason: a portal outside the shadow root renders unstyled.                              |
| FB4 | `useSegmentRangeDrag` writes `document.body.style`.                               | On this page the body belongs to YouTube.                                                    |
| FB5 | The wood texture is an image file.                                                | A content script needs it in `web_accessible_resources`.                                     |
| FB6 | The window is `--fretboard-width` (640px) wide.                                   | The board may need more.                                                                     |
| FB7 | Stored keys are plain strings.                                                    | Check them against the package's data when a point is loaded.                                |
