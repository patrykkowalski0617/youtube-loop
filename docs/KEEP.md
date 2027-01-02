# Things that look removable but are not

Check this list before every cleanup.

- `docs/fixtures/example.html` — a saved YouTube watch page (≈6 MB). Reference
  for the DOM selectors in `src/youtube/`. Nothing imports it and no tool reads
  it; it is there so the selectors can be checked without opening a browser.
  Keep it out of the bundle and out of lint.
- `src/content/index.ts` listens to `yt-navigate-finish` on both `window` and
  `document`. YouTube has dispatched it on either target depending on the
  build; both are needed.
- The `MutationObserver` in `src/content/index.ts` looks redundant next to the
  navigation listener. It is the first-entry path: on a cold load the video
  element and control bar appear after `document_idle`.
- `src/player/loop.ts` enforces play/pause for several frames after Space.
  YouTube's own keyboard handler flips the state back on the next tick; a
  single call is not enough.
- `key` in `manifest.json` pins the extension id to
  `fpjdagokmjppmjhphjfddgfkkjiidbdp` regardless of which folder is loaded
  unpacked. Without it Chrome derives the id from the folder path, and
  `chrome.storage.local` (saved videos, fragments, stats) is tied to the id — so
  loading `dist/` after the root folder looked like all data was gone. Do not
  remove or regenerate it.
- `src/sync/index.ts` deliberately omits `firebase.ts`, `engine.ts`, `googleAuth.ts` and
  `firestoreVideos.ts`. The omission is the mechanism that keeps the Firebase SDK out
  of the content-script bundle; `src/sync/internal.ts` is the barrel the service
  worker uses. Do not "fix" the public barrel by exporting everything.
- `src/sync/config.ts` holds only object literals and imports no SDK, so the content
  script may import it eagerly. Keep it that way.
- `.env.local` holds the Firebase config; it is gitignored on purpose even though the
  values are public identifiers, so that a fork does not silently write to this
  project's database. `.env.example` documents the shape.
- `src/background/serviceWorker.ts` is deliberately not named `index.ts`. CRXJS
  names built chunks after the entry file, so a second `index.ts` entry collides
  with the content script's and the service-worker loader silently ends up
  importing the content-script chunk. Renaming it back breaks sync with no error
  in the build output.
- `src/testing/chromeMock.ts` looks like production code but is only imported by
  `*.test.ts`. It is excluded from coverage and never reaches a bundle.
- The panel and the practice chart are shown and hidden with the `hidden`
  attribute, never `style.display`. An inline `display` overrides the
  stylesheet's `display: flex`, which silently disables every `gap` in the
  layout - the bug that made the redesign look unspaced no matter what the gap
  tokens said. `.ytloop-window[hidden]` and `.ytloop-chart[hidden]` exist for
  this reason.
- Hairline borders stay `1px` and a component's own geometry (switch track and
  knob, chevron, shadow offsets) stays literal in its rule. Only values that
  repeat as decisions - spacing, radius, type, duration, control heights -
  are tokens.
- `src/components/Timeline` appends its strip to the player element, not to
  `.ytp-chrome-bottom`, and measures the progress bar to align itself. Moving
  it inside the chrome would be tidier and would make it vanish every time
  YouTube autohides the controls, which is the one thing it must not do. It
  also skips repositioning when the measured bar has zero width, because a
  collapsed rect would otherwise slam the strip into the corner.
- The timeline strip is a node of its own (`#ytloop-timeline`, inside the
  shadow root of `#ytloop-timeline-surface`, made by `useAppendedNode`) that
  React portals into, not a portal straight into `#movie_player`. React listens on the portal container, so with the player as
  the container YouTube's own listeners on it would see every click, double
  click and right click before the bars could stop them, and a click on a bar
  would also pause the video.
- Timeline bars are `div[role="button"]`, not `<button>`. A button may not
  contain an input, so the note field could not take focus and keystrokes were
  reported against the bar - which made the extension's own space shortcut
  play the video while someone was typing.
- Timeline bars set `color-scheme: var(--timeline-scheme)` (`only light`)
  although the page never asks for a scheme. It is the opt-out from Chrome's
  forced dark mode: without it the white bars on the black player are inverted
  to black and vanish. Plain `light` does not opt out.
- The panel, the drawer and the timeline render inside open shadow roots
  (`createSurface`), each with `surface.css` in a `<style>`. The tokens and the
  `@property` declaration stay in the page stylesheet on purpose: custom
  properties inherit into a shadow tree from `:root`, while Chrome ignores
  `@property` inside a shadow root.
- The surfaces have one dark finish and do not follow YouTube's theme: they are
  drawn as hardware (`docs/REAL_UI.md`), and hardware keeps its colour.
- The progress-bar markers and `playerControls.css` stay in
  the page's DOM and stylesheet. They sit inside YouTube's own nodes and borrow
  their layout; a shadow root there would cut them off from it.
- Inside a shadow root `e.target` seen from the window, and
  `document.activeElement`, are the host, not the field. So `shieldKeys` and
  `useOutsidePointerDown` read `e.composedPath()`, and the scrub fields ask
  `isFocused`, which looks in the node's own root. Going back to `e.target` or
  `document.activeElement` silently breaks typing in the panel and lets
  YouTube's own keys through.
- Stacking is one scale in `tokens.css`: windows (`--z-window` plus
  `--ytloop-stack` from `windowStack`), the drawer over them, the taskbar over
  everything. Stylelint rejects a `z-index` that is not one of those tokens.
- A click outside closes the drawer, except on the buttons that carry
  `data-drawer-tab`; without that the pointer-down would close it and the click
  would slide it open again.
- `isEditableTarget` checks `document.activeElement` as well as the event
  target. Some hosts report a key event against an ancestor, and the space
  shortcut must never fire while a field has focus.
- The note editor (`src/components/NoteEditor`) shields `keydown`, `keyup` and `keypress`, not just
  `keydown`. YouTube toggles playback from `keyup`, so shielding one event
  type let a typed space start the video. `isEditingNote()` additionally stands
  the extension's own space shortcut down while a note is open, so the fix does
  not rest on listener ordering alone.
- The target burst fires on a false-to-true transition held in a ref by
  `useBurst` (`src/components/LoopControls/hooks`),
  and the first call only records the state. Firing on the value itself would
  repeat the burst on every status refresh, and firing on the first call would
  set one off just for opening the panel on a video already at its target.
- Each burst's teardown timer closes over its own element, so a stale timer can
  only remove a node that is already detached. That is why there is no timer
  handle to cancel.
- `npm run lint:css` checks that every `var(--x)` resolves against
  `src/styles/tokens.css`. An undefined custom property makes the whole
  declaration invalid at computed-value time, so a rule silently renders
  nothing - a burst effect once shipped with no border, no blur and no scale
  because three tokens were missing, and both the build and the tests passed.
- Text fields that live on a YouTube page shield their own keystrokes through
  `useKeyShield` (`src/hooks/useKeyShield.ts`) and detach the shield when they go away. Skipping the
  detach leaks a window listener on every drawer remount, and skipping the
  shield lets a typed space reach YouTube's player controls.
- `src/player/speed.ts` compares an incoming rate against `store.appliedSpeed`
  instead of raising a flag around the write. `ratechange` fires asynchronously,
  so a flag set and cleared around `video.playbackRate = x` is already down when
  the event lands, and the looper's own rate gets recorded as the viewer's
  choice - which is what made a disabled looper keep playing at 0.5.
- `adoptVideoSpeed()` runs on `loadedmetadata`, not only when the video element
  is attached. YouTube reuses the same `<video>` across navigations and resets
  its own speed to Normal, so without it the remembered "YouTube speed" survives
  from the previous video and is handed back on the next release.
- `src/components/SavedTab/SavedTab.css` (the tag rules) is the one place outside `tokens.css` that composes a
  colour: `--tag-color: oklch(var(--tag-lightness) var(--tag-chroma)
var(--ytloop-tag-hue))`. A custom property containing `var()` is substituted
  on the element it is declared on, so the composition cannot live in
  `tokens.css` - there the per-chip hue would always resolve to the `:root`
  default. Lightness and chroma stay tokens, and every other tag rule mixes
  `var(--tag-color)`.
- `TagEditor` and `RenameField` (under `src/components/SavedTab`) read Enter and
  Escape through `useKeyShield`, not through an `onKeyDown` prop. The shield
  stops immediate propagation at the window in capture, so neither a listener
  on the field itself nor React's own listener on the portal root ever runs.
- The tag field builds its own suggestion list instead of a native `datalist`.
  The browser renders a datalist popup in its own chrome - unstyled, wrongly
  placed against a fixed panel on a YouTube page, and with no colour swatch, so
  nothing tied it to the field that opened it.
- Suggestion rows commit on `mousedown` with `preventDefault`, not on `click`.
  A click would first blur the field, and the blur handler closes the editor and
  commits whatever was typed, so the pick would never arrive.
- The panel's stored position is a share of the free space (0-1 per axis), not a
  pixel offset. A pixel offset saved in a wide window drops the panel outside a
  narrow one, and a panel parked at the right edge has to stay at the right edge
  when the window changes. `panelLeft`/`panelTop` from before the change
  normalise into that range, so an old value lands at an edge instead of off
  screen.
- `settleWindow` (`src/components/WindowFrame/helpers/placement.ts`) skips a hidden
  window: `offsetWidth` reads 0 while the `hidden` attribute is set, so the
  placement would be computed against a window of no size. Showing the window
  applies the position again.
- Removing a saved video writes `ytloop:removed:<id>` before it deletes the video's
  own keys. That tombstone is the only thing that stops the next full sync from
  pulling the surviving cloud copy back. Each one is a key of its own because the
  page and the service worker would overwrite each other in a shared list, and only
  the sync that deleted the remote document may forget it. The worker tells the
  user's changes from its own writes by `ytloop:edited:<id>`, so `writeVideoRecord`
  must not write that key.

- `src/i18n/index.ts` exports `languages`, `runtime`, `statsFormat` and `types`, not `en.ts` and
  `pl.ts`. The dictionaries are reached through `DICTIONARIES` in `languages.ts`,
  so the active language is the only way to read a string and no module can pin
  itself to one language by importing its dictionary directly.
- `src/styles/playerControls.css` forces YouTube's bottom control bar visible with two
  `!important` declarations while a start or end readout is being scrubbed. YouTube
  autohides the bar by writing `opacity` and `visibility` from its own rules, and the
  point of the class is that the progress bar and the timeline strip stay on screen
  during the drag. `src/youtube/playerControls.ts` adds the class to the player element and
  `src/components/LoopControls/helpers/scrubbable.ts` removes it when the drag ends; the class lives on the player, not on
  the panel, because YouTube re-renders its own chrome but never strips an unknown class.
- In `InstrumentDoor.css` the keyframes `ytloop-neck-up` are `ytloop-neck-down` played
  backwards, written out. Using one set with `animation-direction: reverse` would keep
  the animation's name, so a door closed while it is still opening would not start its
  closing animation from the beginning.
- The taskbar (`is-maxed`) and the fragments window (`ytloop-flash`) get their
  classes with `classList` from `useClassToggle` and `useWindowFlash`, so their
  `className` in React must never change or it would wipe them.
- An open note editor is saved, not dropped, when its surface goes away
  (`finishNote(true, surface)` on unmount of the fragment list and of the
  timeline strip). Closing the panel or leaving the video mid-edit used to keep
  what was typed; the editor's own blur never fires once React has removed the
  field.
