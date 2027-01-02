# YouTube Loop 🔁

A browser extension (Chrome / Edge / Brave / Opera — Manifest V3) that lets you
mark the **start** and **end** of a loop on a YouTube video and replay the chosen
segment over and over.

## Features

- **Loop marks** — set the start and the end with **⏱** (takes the current video
  time) or type them (`m:ss.hh`, `h:mm:ss`, or plain seconds). The loop jumps
  back to the start whenever the video reaches the end.
- **Gap between repetitions** — a pause before each new pass, 1 s by default,
  stored globally.
- **Speed modes** — _Full speed_, _Fixed_ (one playback speed for the loop) or
  _Ramp_ (each pass gets faster by a step, from a start speed to a target, range
  0.25–2x). Stored per video. When the ramp holds its target the panel glows.
  The marks and the number fields can be dragged up and down, stepped with the arrow keys, or
  turned with the wheel while focused.
- **Fragments** — **+** saves the marked segment as a fragment of the video (and
  saves the video to the list if it is not there yet). Fragments are listed
  in their own window and drawn as bars just above YouTube's progress bar, stacked
  in lanes when they overlap. Click a fragment to loop it; double-click to write
  a note on it. With one fragment loaded, right-click another to select
  everything between them and loop it as one; merge the group to keep it. Every
  fragment change can be undone and redone.
- **Progress-bar markers** highlighting the looped segment.
- **Drawer**, opened from the taskbar, with three views:
  - _Statistics_ — practice time per day with the best tempo of each day,
    repetitions, sessions, streaks, tempo history, time by hour, by fragment and
    by tag; for this video or for all videos, over a chosen number of days. The
    last counted repetition can be taken back.
  - _Saved videos_ — every saved video with its thumbnail, played time, notes and
    tags; search titles, tags and notes, filter by tag, sort four ways. Clicking
    a card loads its settings, navigating to the video if needed; clicking a note
    loops that fragment. Removing a card waits a few seconds so it can be undone.
  - _Settings_ — language (English or Polish), the keyboard shortcuts, and the
    account row for sign-in and sync.
- **Keyboard shortcuts** on a video page, outside text fields:

  | key                    | action                                           |
  | ---------------------- | ------------------------------------------------ |
  | Space                  | Play from the loop start, or pause while playing |
  | R                      | Turn the loop on or off                          |
  | S                      | Save the current segment as a fragment           |
  | [ / ]                  | Set the loop start / end to the current time     |
  | P                      | Add a point at the current time                  |
  | Ctrl+Z                 | Undo the last fragment or point change           |
  | Ctrl+Shift+Z or Ctrl+Y | Redo the change                                  |

- **Taskbar** at the bottom of the page: play, play from the start, the loop
  switch and the current speed (which opens the speed modes and the gap); the
  windows, with one button that minimizes them all and brings them back; the
  saved videos, statistics and settings, which open in a drawer on the right;
  undo and redo.
- **Windows** — the fragments (with the loop marks on top), the speed and the
  chord table are separate windows: drag them by the header and minimize them.
  Positions are remembered.
- **Points and the fretboard**: the add point button on the taskbar (or `P`)
  puts a point on the video timeline, and picking a chord with no point active
  adds one. The chord dial and the shapes listed by the chord table set what the point shows;
  playback reaching it, or a click on its marker (which also seeks there), puts
  that on the fretboard, which lies over the video just under YouTube's header and scrolls with the
  page. The fretboard and the dial are shown and hidden from the taskbar. Drag the
  dial by its ribbed face to move it.
  Adding, changing and removing points can be undone.
- Follows YouTube's light and dark theme and its in-page navigation (switching
  videos without a reload).

## Installation (from a release zip)

1. Run `npm run build` (or download `release/youtube-loop-<version>.zip` from CI)
   and unpack it, or use the `dist/` folder directly.
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`,
   `opera://extensions`).
3. Enable **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the `dist/` folder.
5. Open any video: `https://www.youtube.com/watch?v=...`.

The taskbar appears at the bottom of the page, and the fragments window in the
top-right corner.

## Usage

1. Scrub the video to where the loop should start and click **⏱** next to
   _Start_; do the same for _End_ (or press `[` and `]`).
2. Turn the loop on with the loop button on the taskbar (or press
   `R`). Space plays the segment from its start.
3. Press **+** (or `A`) to keep the segment as a fragment and come back to it
   later from the list, the bars above the progress bar or the drawer.

## Account and cloud sync (optional)

Signing in with Google mirrors the saved videos, fragments and practice stats to
Firestore under `users/{uid}/videos/{videoId}`, so they survive reinstalling the
extension and follow you to another machine. Everything works signed out —
`chrome.storage.local` stays the source of truth and the cloud is a mirror.

The panel shows a sign-in row only when the build has Firebase credentials
(`.env.local`, see `.env.example`); without them the row is hidden and no
Firebase code is loaded.

How it fits together:

- The **service worker** (`src/background/`) owns Firebase. Sign-in uses
  `chrome.identity.launchWebAuthFlow` to get a Google `id_token`, then
  `signInWithCredential`; no offscreen document and no hosted page are needed.
- The **content script never loads the SDK** — it asks the worker with
  `chrome.runtime.sendMessage`, and the worker sends account changes and pulled
  data back to each open tab with `chrome.tabs.sendMessage` (a runtime broadcast
  from a worker never reaches content scripts). Keeping the ~160 KB SDK off every
  YouTube page is why `src/sync/index.ts` exports only the SDK-free modules.
- A pull runs on sign-in and on worker start; pushes are debounced 1.5 s after a
  change. Conflicts resolve per video by `updatedAt`, newest wins.
- `firestore.rules` restricts every document to its owner: `request.auth.uid == uid`.

## Development

Requires Node 22 (`.nvmrc`).

```sh
npm install
npm run dev              # Vite + CRXJS: load dist/ unpacked once, then edits hot-reload on youtube.com
npm run check            # structure, typecheck, lint (TS and CSS), format, dead code, tests
npm run build            # dist/ + release/youtube-loop-<version>.zip
```

`npm run dev` writes a development build to `dist/`; load that folder as an
unpacked extension and keep the dev server running — content-script and CSS
changes are hot-reloaded on the YouTube tab.

### Layout

The UI is React 19 with one root (`src/App`), rendered inside a shadow root so
YouTube's CSS and the extension's cannot affect each other; places that belong
to YouTube (the player controls, the progress bar) are reached with portals. State lives in
vanilla Zustand stores, read by components through hooks.

```
src/
  content/     entry point: bootstraps everything, owns nothing else
  App/         the one React root
  components/  React components, one folder each with its own stylesheet
  hooks/       React hooks shared by components
  store/       UI state (selection, panel, drawer, account) in Zustand stores
  shortcuts/   keyboard shortcuts on the watch page
  core/        pure logic: time, speed, fragments, stats - no DOM, no chrome.*
  storage/     the only place that touches chrome.storage
  youtube/     the only place that knows YouTube's DOM
  player/      loop engine driving the <video> element, and its store
  sync/        sign-in and the Firestore mirror (index.ts is SDK-free on purpose)
  background/  MV3 service worker: the only place the sync engine runs
  i18n/        every user-visible string, and the statistics formatters
  styles/      tokens.css (all colours) and the sheets shared by components
docs/          plans, open threads, things that look removable but are not
```

Working rules for contributors live in `CLAUDE.md`.

## Licence

Copyright (c) 2026 Patryk Kowalski. All rights reserved. This code is
proprietary: it may be read here, but not used, copied, modified or
redistributed without written permission. See `LICENSE`.
