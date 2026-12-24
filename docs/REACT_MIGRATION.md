# React migration

Working document for rewriting the UI layer from imperative DOM code to React.
Thread ids (M…, B…, P…, DF…) are stable and never renumbered. Closed threads stay
in place with the date.

Constraints for the whole migration: work on the branch `react-migration`; **no push**;
no `npm run dev`; **no build while a step is half-done, one `npm run build` at the end
of every finished step**. The user tests every step live on YouTube from `dist/`, so
`dist/` must always hold a working version.

## Status

| phase | state                                                                                                                                                     |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | R1–R10 confirmed; M1, M2 closed; `main` (P1–P3, v2.32.0) merged in v2.32.1; UI batch U1–U17 in v2.33.0; M3 closed (characterisation and golden DOM files) |
| 1     | not started                                                                                                                                               |
| 2     | not started                                                                                                                                               |
| 3     | not started                                                                                                                                               |

## Decisions

Confirmed by the user on 2026-12-23. R1–R8 as recommended below, with these outcomes:

- **R1** — plain CSS stays, laid out as in R9.
- **R6** — left to me: knip and the structure script go in; husky and lint-staged do not (see R6 below).
- **R7** — the branch `react-migration` exists; it is merged into `main` when the migration is done.
- **R8** — replaced: a build at the end of every finished step (see Constraints).

| id  | question              | decision                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R9  | Where the CSS lives   | Each component folder holds its own stylesheet next to it (`Panel/Panel.css`, imported by `Panel.tsx`). `src/styles/` keeps only what belongs to no component: `tokens.css`, the base layer and the overrides of YouTube's own chrome. Vite concatenates every imported stylesheet into the one file CRXJS injects today, so there is no runtime cost. Rules move in the same step that ports their component. Lint covers `src/**/*.css`.                     |
| R10 | The fretboard package | It ships React 19 + styled-components 6 as peers and injects its styles at runtime. It lives in a **shadow-root island** (`components/ShadowIsland`): a host element of ours, a shadow root, a portal into it and `StyleSheetManager` pointing its styles there. Only the package goes inside; our own UI stays in the light DOM (P8). The package chunk loads lazily, on first open, so styled-components and the package do not weigh on every YouTube page. |

Recommendations as written before the decision:

| id  | question                                    | recommendation                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | Styling layer                               | **Keep the plain CSS in `src/styles/`** and keep every class name one-to-one. The brief prescribes styled-components, but the project rejected CSS-in-JS on purpose (`ui-tokens` skill, "Not used here"), `stylelint` already checks that every `var(--x)` resolves, and styled-components would add a runtime and ~13 KB gz to every YouTube page. Identical class names also make the port provable: same DOM, same CSS, same look. |
| R2  | Package manager                             | **Stay on npm.** CI, `package-lock.json`, `CLAUDE.md` and `.nvmrc` already assume it; pnpm buys nothing for a single package.                                                                                                                                                                                                                                                                                                         |
| R3  | Folder layout                               | **Keep** `core` (pure functions, the brief's `utils`), `player` (engine), `storage`, `sync` and `youtube` (the brief's `lib`), `i18n`. **Add** `App`, `components`, `hooks`, `store`. **Remove** `ui` at the end. Phase 1 of the brief is mostly done already, so renaming working folders would be churn.                                                                                                                            |
| R4  | State                                       | **Zustand 5.** The engine writes through a vanilla store (`zustand/vanilla`, no React) that lives in `player/`; `src/store/` wraps it in hooks with narrow selectors. UI-only state (selection, drawer, pending removals, account) gets its own stores.                                                                                                                                                                               |
| R5  | React Compiler                              | **Yes**, through `@vitejs/plugin-react` 6 + `babel-plugin-react-compiler` 1.0. It removes hand-written `useMemo`/`useCallback` and its lint rules (`eslint-plugin-react-hooks` 7) are part of the gate either way. Build-time only.                                                                                                                                                                                                   |
| R6  | Extra tooling                               | **knip** (`--production`) and a **structure script**: yes. **husky + lint-staged**: optional, since commits are made only on request and `npm run check` runs before each one anyway. Keep `simple-import-sort` instead of switching to `import-x/order`: it already enforces groups, switching would reorder every file.                                                                                                             |
| R7  | Branch                                      | Work on a branch `react-migration` so `main` stays shippable if a fix is needed in the meantime.                                                                                                                                                                                                                                                                                                                                      |
| R8  | Visual checks and bundle checks need builds | Between checkpoints, the proof is a jsdom DOM comparison against snapshots taken from the old code (M3). At each checkpoint the user decides when to build (or lets me build). A second unpacked copy is not possible: `key` in `manifest.json` pins one extension id.                                                                                                                                                                |

Brief rules that do not apply here, and why:

- `tsc -b` instead of `tsc --noEmit`: the trap is a solution `tsconfig` with references. This project has one plain `tsconfig.json`, so `tsc --noEmit -p tsconfig.json` does check everything. Keep it, add `.tsx` to `include`.
- `src/index.css`, `components/ui/tokens.ts`, `parts.tsx`, `mixins.ts`: these follow from styled-components. With R1 they are replaced by `src/styles/tokens.css` and the feature stylesheets, as today.
- `index.html` backdrop, Radix, breakpoints: no page of our own, no Radix, no responsive layout.
- `docs/react-migration.md` is named `REACT_MIGRATION.md` to match the other files in `docs/`.

## Stack to add

`react` 19.3, `react-dom` 19.3, `zustand` 5.1, `@vitejs/plugin-react` 6.4, `babel-plugin-react-compiler` 1.0 (+ its `@rolldown/plugin-babel` peer),
`@types/react`, `@types/react-dom`, `eslint-plugin-react-hooks` 7.1, `@testing-library/react` 16, `@testing-library/user-event` 14, `knip` 6.
Versions checked against npm on 2026-12-23. `@crxjs/vite-plugin` stays on 2.x; 3.0 is a separate upgrade (DF3).
`styled-components` 6 joins with the fretboard package (DF4), not before.

## Tooling notes (M2)

- knip runs with `KNIP_DISABLE_RAW_TRANSFER=1` (set by `scripts/deadcode.mjs`): the parser's raw-transfer mode tries to allocate one large buffer and fails on this machine.
- Vitest keeps the existing convention, `// @vitest-environment jsdom` on the first line of each DOM test, instead of the brief's two projects. Node stays the default, so the slow-suite trap the brief describes cannot happen.
- `noUncheckedSideEffectImports` does not catch a mistyped `.css` import: `vite/client` declares every `*.css` module. A wrong stylesheet path still fails at build time.
- husky and lint-staged are not added (R6): commits happen only on request, and `npm run check` runs before each one.

## CSS order guard (R9)

Moving a rule to another file can change the concatenation order, and with it which
of two rules of equal specificity wins. `scripts/compareCss.mjs` parses the built
content-script stylesheet before and after a step and fails if (a) the multiset of
rules differs, or (b) two rules that set the same property with equal specificity
swapped their relative order. It runs on the build at the end of every step that
moves CSS.

## Fretboard package integration (R10)

What the package needs, as reported by the package's own session on 2026-12-23,
and what each item means inside a content script on youtube.com:

| id  | need                                               | consequence here                                                                                                                                                                                                                 |
| --- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1  | ~50 CSS variables, today on `:root`                | Must be scoped to the package's own root element, otherwise they land on YouTube's `:root`. The package plans this.                                                                                                              |
| K2  | Global reset (`box-sizing`, margins) and body font | Same: scoped to the package root inside the shadow root.                                                                                                                                                                         |
| K3  | IBM Plex Sans via `@import` from Google Fonts      | `@font-face` declared inside a shadow root is ignored by Chrome; it must be registered on the document. Loading from Google may also be blocked by YouTube's CSP. The font should ship as a file with the extension.             |
| K4  | `wood.webp` (~270 kB) imported as an asset         | A Vite asset URL like `/assets/wood.webp` resolves against `youtube.com` in a content script. The file needs `web_accessible_resources` and a URL from `chrome.runtime.getURL`, so the package must accept the URL from outside. |
| K5  | Styles injected into `document.head`               | Redirected with `StyleSheetManager target` to the shadow root.                                                                                                                                                                   |
| K6  | No `@property`                                     | Good: `@property` does not work inside a shadow root.                                                                                                                                                                            |
| K7  | Peers `react`, `react-dom`, `styled-components`    | One copy of each in the extension. The package should be ESM with `sideEffects: false` so the lazy chunk stays small.                                                                                                            |

## Inventory

### Surfaces

| surface                                                                   | mounted in                               | modules today                                                                                                                                                                               |
| ------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Player button                                                             | `.ytp-right-controls` (YouTube)          | `ui/playerButton`                                                                                                                                                                           |
| Progress-bar markers                                                      | `.ytp-progress-bar` (YouTube)            | `player/markers`                                                                                                                                                                            |
| Panel (header with undo/redo, stopwatch, tempo, transport)                | `#ytloop-panel` in `body`                | `ui/panel`, `panelTemplate`, `panelWire`, `panelSync`, `panelVisibility`, `panelAside`, `historyControls`, `segmented`, `drag`, `scrubbable`, `burst`, `playerControls`, `icons`, `version` |
| Fragment list (panel aside, drag handle, Merge/Clear dock below the list) | inside the panel                         | `ui/fragmentList`, `fragmentGestures`, `fragmentState`, `fragmentHover`, `noteEditor`, `icons`                                                                                              |
| Timeline strip                                                            | `#ytloop-timeline` in the YouTube player | `ui/timeline`, `timelineBar`, `fragmentGestures`, `fragmentHover`, `noteEditor`                                                                                                             |
| Drawer dock (handle only)                                                 | `#ytloop-drawer-dock` in `body`          | `ui/sideDrawer`                                                                                                                                                                             |
| Drawer shell and tabs                                                     | `#ytloop-drawer` in `body`               | `ui/sideDrawer`, `segmented`                                                                                                                                                                |
| Saved tab (search + sort row)                                             | drawer body                              | `ui/savedTab`, `savedCard`, `savedTags`, `savedUndo`, `tagChip`, `tagRename`, `tagSuggest`, `drawerTags`                                                                                    |
| Stats tab                                                                 | drawer body                              | `ui/statsTab`, `segmented`, `chart`, `practiceCharts`, `practiceStats`, `statTiles`, `bars`, `statsFormat`                                                                                  |
| Settings tab                                                              | drawer body                              | `ui/settingsTab`, `languageSelect`, `shortcutList`, `account`                                                                                                                               |

The panel speed-mode switch, the drawer tabs and the stats scope/range switches share one look (`styles/segmented.css`, `SEGMENTED_CLASS`/`SEGMENTED_OPTION_CLASS` in `ui/segmented`): one `Segmented` component in M8. The transport is Play/Pause (`player.togglePlayback`), from start, loop toggle (`aria-pressed`).

Out of scope: `background/serviceWorker.ts` (no UI), `core`, `storage`, `sync`, `youtube` (no DOM writes of ours except `youtube` selectors).

### Module-level mutable state

| state                                                                                              | owner today                            | written by                                                           | read by                                                       | target                                                                                                                       |
| -------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `videoId`, `settings`, `fragmentHistory`, `global`, `tags`, `stats`, `statsUndo`, `currentSpeed`   | `player/store` (mutated in place)      | `player/actions`, `fragmentActions`, `loop`, `speed`, `practice`     | the whole UI, through `notify(kind)` + direct reads           | vanilla Zustand store in `player/`, immutable updates, hooks in `store/usePlayerStore`                                       |
| `video`, `externalSpeed`, `appliedSpeed`, `inTail`, `tailTimer`, `desiredPlayState`, `loopRateMin` | `player/store`                         | engine                                                               | engine only                                                   | engine-private runtime module in `player/`, not reactive                                                                     |
| play state (`play`/`pause`)                                                                        | `video.paused` + `notify("playState")` | `player/video`                                                       | `panelSync.syncPlayButton`                                    | `isPlaying` fact in the player store, written by the `play`/`pause` handlers                                                 |
| `passSeconds`, `watchSeconds`, `idleSeconds`, `lastTickAt`, `pausedAt`                             | `player/practice`                      | engine                                                               | engine                                                        | unchanged                                                                                                                    |
| selection set, note draft, hovered fragment                                                        | `ui/fragmentState`                     | gestures, note editor, `fragmentHover` (list rows and timeline bars) | fragment list, timeline, dock, `isEditingNote()` in shortcuts | `store/useFragmentSelectionStore`; `isEditingNote` derived from `editing !== null`; `hovered` cleared when its fragment goes |
| open note editors                                                                                  | `ui/noteEditor` (`openEditors`)        | note editor                                                          | `closeNoteEditors`, `isEditorOpenIn`                          | gone: the editor is a component, its unmount cleanup commits; derived from the store                                         |
| rendered signatures                                                                                | `ui/fragmentList`, `ui/timeline`       | renderers                                                            | renderers                                                     | gone (React reconciliation, stable keys)                                                                                     |
| panel visible, `autoOpened`                                                                        | `ui/panelVisibility` (`hidden` attr)   | button, close, auto-open                                             | button class, position                                        | `store/usePanelStore`                                                                                                        |
| `known` (burst edge)                                                                               | `ui/burst`                             | `updateBurst`                                                        | `updateBurst`                                                 | hook with the previous value in a ref                                                                                        |
| drawer open, active tab                                                                            | `ui/sideDrawer` (class + `let`)        | handle, close, outside click, tabs                                   | drawer, `refreshTab`                                          | `store/useDrawerStore`                                                                                                       |
| saved query, sort, tag filter                                                                      | `ui/savedTab`, `ui/drawerTags`         | search, sort, chips                                                  | saved list                                                    | `useDrawerStore` (they survive closing the drawer today, so they must not be local state)                                    |
| stats scope, range, render token                                                                   | `ui/statsTab`                          | segmented controls                                                   | stats tab                                                     | scope/range in `useDrawerStore`; the token becomes effect cleanup                                                            |
| pending removals (countdown + interval)                                                            | `ui/savedUndo`                         | delete, undo, tick                                                   | saved cards                                                   | `store/useSavedRemovalStore`; the timers stay in its actions, outside components                                             |
| account `SyncState`                                                                                | `ui/account`                           | runtime messages                                                     | settings tab                                                  | `store/useAccountStore`, fed once from `content`                                                                             |
| language menu                                                                                      | `ui/languageSelect` (`current`)        | menu                                                                 | menu, drawer                                                  | component-local state                                                                                                        |
| active language + listeners                                                                        | `i18n/runtime`                         | `setLanguage`                                                        | everything through `t`                                        | unchanged; `hooks/useTranslation` subscribes with `useSyncExternalStore`                                                     |
| `unsubscribe` handles                                                                              | `ui/panel`, `ui/historyControls`       | mount                                                                | unmount                                                       | gone                                                                                                                         |

### Side effects

| effect                                                                                                                             | where                                                                    | target                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `yt-navigate-finish` on `window` and `document` (KEEP), 300 ms settle                                                              | `content/index.ts`                                                       | stays in `content`; writes a page store (`isWatchPage`, `videoId`)                                                 |
| `MutationObserver` on `documentElement` (KEEP)                                                                                     | `content/index.ts`                                                       | stays; also refreshes the YouTube host nodes the portals need                                                      |
| keyboard shortcuts (`keydown`/`keyup`, `window` capture, `heldCodes`), Space included                                              | `ui/keyboardShortcuts` (`listenForShortcuts`), table in `core/shortcuts` | `hooks/useShortcuts` mounted once in the root; typing check via `composedPath` + `isEditableTarget` stays a helper |
| `resize` → panel position                                                                                                          | `content/index.ts`                                                       | panel hook                                                                                                         |
| marker tick, `requestAnimationFrame` + 500 ms                                                                                      | `content/index.ts`                                                       | one `useLayoutTick` hook for markers and timeline geometry                                                         |
| `runtime.onMessage` (`pulled`, `stateChanged`), `sendMessage`                                                                      | `content`, `ui/account`                                                  | `content` (pulled), account store (state)                                                                          |
| video listeners (`timeupdate`, `loadedmetadata`, `play`, `pause`, `ratechange`)                                                    | `player/video`                                                           | unchanged                                                                                                          |
| tail timer, play-state enforcement 6 × 40 ms (KEEP)                                                                                | `player/loop`                                                            | unchanged                                                                                                          |
| `chrome.storage`                                                                                                                   | `storage`                                                                | unchanged                                                                                                          |
| `window` `mousemove`/`mouseup` for drag, several handles (panel header, fragment aside; `input`, `button`, `label`, `ul` excluded) | `ui/drag` (`enableDrag(handles, target)`)                                | `hooks/useDrag`, removed in cleanup (fixes B1)                                                                     |
| pointer capture, non-passive `wheel`                                                                                               | `ui/scrubbable`                                                          | `hooks/useScrub`; `wheel` attached natively with `{ passive: false }` (P2)                                         |
| key shield, `window` capture × 3 event types (KEEP)                                                                                | `ui/keyShield`                                                           | `hooks/useKeyShield` (P1)                                                                                          |
| `document` `pointerdown` capture (outside click)                                                                                   | `ui/sideDrawer`                                                          | `hooks/useOutsideClick`                                                                                            |
| 1 s countdown intervals                                                                                                            | `ui/savedUndo`                                                           | removal store actions                                                                                              |
| flash timeouts (add button 1200 ms, panel 900 ms), burst teardown                                                                  | `ui/dom`, `playerButton`, `burst`                                        | `hooks/useFlash`, burst component                                                                                  |
| class on the YouTube player while scrubbing (KEEP)                                                                                 | `ui/playerControls`                                                      | stays a plain function called from `useScrub`                                                                      |
| layout reads (`getBoundingClientRect`, `offsetWidth`)                                                                              | aside flip, drag, position, language menu, burst, timeline               | `useLayoutEffect` in the owning hook                                                                               |
| `matchMedia(prefers-reduced-motion)`                                                                                               | `ui/burst`                                                               | unchanged inside the burst hook                                                                                    |
| `location.href` navigation                                                                                                         | `player/actions`                                                         | unchanged                                                                                                          |

## Target structure

```
src/
  App/              App.tsx: one React root, StrictMode; portals into YouTube nodes
  components/
    PlayerButton/   portal into .ytp-right-controls
    ProgressMarkers/ portal into .ytp-progress-bar
    Panel/          elements/: Head, Marks, MarkReadout, Tempo, SpeedFields, Transport, FragmentAside, Burst
    Timeline/       portal into the player; elements/: TimelineBar
    FragmentList/   used by Panel
    NoteEditor/     shared by FragmentList and Timeline
    SelectionDock/  shared by FragmentList and Timeline
    Drawer/         elements/: Dock, Handle, HistoryControls, Head, Tabs
    SavedTab/       elements/: SearchField, SortField, TagFilter, SavedCard, SavedTags, TagEditor, TagRename, TagSuggestions, UndoRow
    StatsTab/       elements/: Chart, StatSection, TileGrid, BarList, PracticeSections, LibrarySections
    SettingsTab/    elements/: LanguageSelect, Account
    ui/             Segmented, TagChip, Icon
  hooks/            useTranslation, useKeyShield, useScrub, useDrag, useOutsideClick, useFlash, useLayoutTick, useHostNode
  store/            usePlayerStore, usePageStore, usePanelStore, useDrawerStore, useFragmentSelectionStore, useSavedRemovalStore, useAccountStore
  content/ core/ player/ storage/ sync/ youtube/ i18n/ styles/ testing/   as today
```

One React root in our own container on `body`. YouTube-owned places (controls, progress bar, player) are reached with `createPortal` into a container element we create there; `useHostNode` re-resolves it when YouTube rebuilds its chrome.

## React pitfalls specific to this extension

- **P1 — key shield vs React events.** `shieldKeys` stops `keydown`/`keyup`/`keypress` at the window in capture with `stopImmediatePropagation`, so React's root listener never sees them. Enter/Escape for shielded fields keep going through the shield callback, never through `onKeyDown`. `input`, `change` and `blur` are not shielded, so `onChange`/`onBlur` work.
- **P2 — wheel is passive in React.** `onWheel` cannot `preventDefault`. The scrub hook attaches `wheel` natively with `{ passive: false }`.
- **P3 — `hidden`, never `style.display`** (KEEP). Rendered as `hidden={…}`; components stay mounted where today's code only toggles the attribute.
- **P4 — portal event paths.** React listens on the portal container. A handler that stops propagation inside the timeline strip still stops the native event before it reaches YouTube's player (which would toggle playback), because the container is our strip inside the player. Each portal gets a test for click, double click and context menu not reaching the host.
- **P5 — focused fields.** `setIfNotFocused` semantics: a field shows the store value unless it has focus. The field hook keeps a local draft while focused and commits on change, blur or Enter, as today.
- **P6 — `mousedown` commit in tag suggestions, `div[role=button]` bars, `offsetWidth` read only while visible** (all KEEP) carry over unchanged.
- **P7 — StrictMode.** Every effect is idempotent and its cleanup fully undoes it (listeners, shields, timers, the player class).
- **P8 — no shadow DOM in the port.** Event retargeting would break the key shield (`e.target` becomes the host) and `isEditableTarget`, and `html[dark]` theming would need `:host-context`. See DF1.

## Bugs found while reading (fixed separately, each with approval)

| id  | finding                                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1  | `ui/drag.enableDrag` adds `window` `mousemove`/`mouseup` on every call and never removes them. A language switch remounts the panel, so the listeners pile up, each holding a detached panel.                                                                                                                                                                                                              |
| B2  | `unmountSideDrawer` and `resetSavedTab` have no production caller; only their tests keep them alive. The `runtime.onMessage` listener from `watchAccount` is never removed.                                                                                                                                                                                                                                |
| B3  | `player/actions.currentSnapshot`: `getVideoTitle(store.videoId \|\| t.common.noTitle)` runs after a null check, so the `noTitle` branch is unreachable and the fallback title is the video id.                                                                                                                                                                                                             |
| B4  | `ui/savedTab.renderSavedList` awaits twice with no render token. While typing fast, an older call can finish last and show a stale list. `statsTab` already guards this with a token.                                                                                                                                                                                                                      |
| B5  | No `.gitattributes`, `core.autocrlf=true` and Prettier's default `endOfLine: lf`: every checkout writes CRLF, `prettier --check` then fails, and `prettier --write` leaves LF files that `git status` reports as modified with no content change. That is what made branch switches refuse and other sessions see phantom changes. Fixed 2026-12-24 (v2.32.2): `.gitattributes` with `* text=auto eol=lf`. |

## Migration order

Each step: old module deleted in the same step, gate green (`npm run check` + knip + structure), DOM comparison green, version bumped, visual checklist written, left uncommitted.

### Phase 0 — groundwork

| id  | thread                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | state             |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| M1  | Confirm R1–R10.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | closed 2026-12-23 |
| M2  | Tooling. Closed 2026-12-23 (v2.29.2): `@vitejs/plugin-react` + React Compiler (Babel preset), `@/` alias shared by Vite and Vitest, stricter `tsconfig`, ESLint with react-hooks 7, `local/no-comments`, 150-line limit on `.tsx`, `--max-warnings=0`; stylelint over `src/**/*.css`; `npm run structure` (`scripts/checkStructure.mjs`) and `npm run deadcode` (knip `--production`) inside `npm run check`. Kebab-case files renamed (`serviceWorker.ts`, `playerButton.css`, `playerControls.css`, `viteEnv.d.ts`). knip triage: 7 exports made local, 16 marked `@internal` (exported for tests only), `hasRange` deleted (dead). `react`, `react-dom`, `zustand` join in M4/M7, when first used; knip fails on an installed but unused dependency. Build identical to v2.29.1 byte for byte apart from the renamed worker chunk.                                                                                                                                                                                                                                                                                                         | closed            |
| M3  | Characterisation. Inventory refreshed for P1–P3 (panel layout, shared fragment hover, keyboard shortcuts) and the UI batch U1–U17 (v2.33.0: Play/Pause, shared segmented look, filter row, drag from the aside). Engine pinned: `player/loop` (31 tests), `player/video` (12), `player/actions` (29), each mutation-checked; `testing/fakeVideo` stands in for the element. DOM harness: `testing/domTree` (`normalizedTree`: attributes and class names sorted, inline style normalised, whitespace-only text and comments dropped, live `.value`/`.checked` of form fields recorded) and golden files in `src/testing/golden/*.tree`, written by `ui/panelSnapshots`, `ui/playerSnapshots` and `ui/drawerSnapshots` (panel idle, looping, fixed, ramp, fragments with selection and hover, hidden; player button closed and open; progress markers; timeline strip; drawer closed, Saved, Stats, Settings). Fragment ids are fixed and `Date` is faked, so the files are stable. A React port renders the same state and matches the same golden file; a deliberate markup change is re-recorded with `vitest -u` and reviewed in the diff. | closed            |

### Phase 1 — state and logic out of the DOM

| id  | thread                                                                                                                                                                                                             | state |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| M4  | Player store → vanilla Zustand with immutable updates; runtime fields split into an engine-private module; `notify(kind)` kept as a temporary bridge for the old UI.                                               | open  |
| M5  | UI state → stores: selection/draft, panel visibility, drawer (open, tab, query, sort, tags, scope, range), pending removals, account, page.                                                                        | open  |
| M6  | Remaining logic out of UI modules into tested helpers: chart layout and titles, played text, account label, stats sections choice, field formatting, timeline geometry, dock offset, burst edge, menu focus index. | open  |

### Phase 2 — strangler, one surface at a time

| id  | thread                                                                                              | state |
| --- | --------------------------------------------------------------------------------------------------- | ----- |
| M7  | React root, `App`, `useTranslation`, `useHostNode`, page store fed by `content`.                    | open  |
| M8  | Player button (smallest; proves portals into YouTube's chrome and re-injection).                    | open  |
| M9  | Progress-bar markers (moves `player/markers` out of the engine).                                    | open  |
| M10 | Drawer shell: dock, handle, undo/redo, head, tabs, outside click.                                   | open  |
| M11 | Settings tab: language menu, account.                                                               | open  |
| M12 | Stats tab: sections, tiles, bars, chart, undo repetition.                                           | open  |
| M13 | Saved tab: search, sort, tag filter, cards, tag editor/rename/suggestions, undo row.                | open  |
| M14 | Panel: head + drag, marks with scrubbing, tempo and fields, transport, burst, visibility, position. | open  |
| M15 | Fragment list, selection dock, note editor.                                                         | open  |
| M16 | Timeline strip (reuses note editor and dock).                                                       | open  |

### Phase 3 — removal and verification

| id  | thread                                                                                                                                                                                                             | state |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| M17 | Remove the bridge: `notify`/`ChangeKind`/`subscribe`, `src/ui/`, unused ids in `dom.ts`; slim `content/index.ts`.                                                                                                  | open  |
| M18 | With the user's go-ahead: build, Firebase still absent from the content chunk, size before/after, full manual pass on YouTube. Update `CLAUDE.md`, `KEEP.md`, the `ui-tokens` skill, `README`. Major version bump. | open  |

## Deferred

| id  | what                                                                   | why                                                                                | resumes when                                                                                                                                                                                            |
| --- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DF1 | Shadow DOM for our own surfaces (the package gets its island now, R10) | Changes event targets (P8) and theming; a port must not change behaviour.          | After M18, or when YouTube's CSS starts to clash with ours.                                                                                                                                             |
| DF2 | Closed 2026-12-23: replaced by R9, CSS moves with each component.      |                                                                                    |                                                                                                                                                                                                         |
| DF3 | `@crxjs/vite-plugin` 3.0                                               | Unrelated upgrade; mixing it in would blur what broke.                             | After M18.                                                                                                                                                                                              |
| DF4 | The fretboard package (R10, K1–K7)                                     | Comes after the shell exists; the package is still moving K1–K4 onto its own root. | After M10, once the package scopes its variables, reset and font and takes the texture URL from outside. Placement: most likely a floating window like the panel (user, 2026-12-23, concept not final). |
