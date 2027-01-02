# YouTube Loop — working rules

Browser extension (Manifest V3: a content script, plus a service worker for
sync) that loops a segment of a YouTube video. TypeScript; the UI is React 19
with vanilla Zustand stores (the port is recorded in `docs/REACT_MIGRATION.md`).
Build: Vite + CRXJS.
Tests: Vitest. Lint: ESLint + Prettier. Node version in `.nvmrc`.

## Commands

- `npm run dev` — Vite dev server with extension HMR; load `dist/` unpacked.
- `npm run build` — production build, then `check:bundle` (no Firebase in what the page loads, a size limit) and `check:extension` (the finished extension opens every window in a headless Chrome without an error), into `dist/` plus `release/youtube-loop-<version>.zip`.
- `npm run check` — structure + typecheck + lint (JS and CSS) + format check + dead code (knip) + copied code + layers + guards + all tests, two steps at a time (`scripts/check.mjs`). Must pass before any commit.
- `npm run check:quick` — the same static checks, but only the tests related to uncommitted changes. For use while working, never instead of the full check.
- `npm run structure` — `scripts/checkStructure.mjs`: file and folder naming, hooks only in `hooks/`, component folder shape.
- `npm run deadcode` — knip in production mode: unused files, exports and dependencies. An export used only by its test is marked `/** @internal */`.
- `npm run css:compare -- <before.css> <after.css>` — `scripts/compareCss.mjs`: fails if a build lost or gained a declaration, or reordered two that compete for the same element and property. Run it on the built stylesheet whenever CSS moves.
- `npm run guards` — `scripts/checkGuards.mjs`: logic without a test file, the same declaration in several files, unused tokens, classes and texts.
- `npm run layers` — dependency-cruiser: no import cycles, each folder imports only what its layer allows (`.dependency-cruiser.js`).
- `npm run copies` — jscpd: the share of copied code stays under the limit in `.jscpd.json`.
- `npm run check:advisories` — `scripts/checkAdvisories.mjs`: fails on a known security hole in any dependency, apart from the few packages that never reach the extension (T29). CI runs it. If npm 11.0.0 crashes while fixing one, use a newer npm.
- `npm run test:coverage` — fails below the least coverage per folder in `vitest.config.ts`. CI runs it; run it before pushing. The numbers only go up.
- `npm test` — Vitest once for both suites (`test:app`, `test:instrument`), in the `vmThreads` pool: as isolated as separate processes and about four times faster; `npm run test:watch` for watch mode. "Cannot find module" for a file you have just renamed is a stale cache: `npx vitest --clearCache`.

No check has a list of accepted problems. What a check finds is fixed, never
suppressed.

## Layout

- `src/content/` — the single entry point (`index.ts`): bootstraps everything, owns nothing else.
- `src/core/` — pure logic (time, speed, fragments, stats, state shape). No DOM, no `chrome.*`.
- `src/storage/` — the only place that touches `chrome.storage`. Promise-based.
- `src/youtube/` — the only place that knows YouTube's DOM (selectors, video id, title, navigation).
- `src/extension/` — asks Chrome about the extension itself (the address of a shipped file).
- `src/player/` — loop engine driving the `<video>` element. Player state lives in a vanilla Zustand store (`store.ts`), written only through `setPlayerState`/`updateSettings`/`updateGlobal` (immutable); engine-only mutable fields live in `runtime.ts`.
- `src/App/` — the one React root (`mountApp`, StrictMode), rendered inside an open shadow root on `#ytloop-root` so YouTube's CSS and ours cannot touch each other; the YouTube-owned progress bar is reached with portals and stays in the page's DOM.
- `src/components/` — React components, one folder each, with their own stylesheet next to them. `components/ui/` holds the shared pieces that are not components (icons, the shadow surface, the focus check).
- `src/hooks/` — React hooks shared by components (language, YouTube host nodes, player store, watch page, outside clicks, key shield).
- `src/store/` — UI state in vanilla Zustand stores (fragment selection, panel, drawer, pending removals, account and its messages to the service worker, page changes), with `useXStore` hooks in their own folders. No DOM.
- `src/shortcuts/` — the keyboard shortcuts on the watch page and the check that keeps them out of text fields.
- `src/sync/` — Google sign-in and the Firestore mirror. `index.ts` exports only the SDK-free modules (`config`, `messages`, `runtime`); everything that pulls the Firebase SDK is reached through `internal.ts` and must never be imported by anything the content script loads.
- `src/background/serviceWorker.ts` — the MV3 service worker: the only place that runs the sync engine. Every manifest entry point needs a distinct file name; two entries both called `index.ts` make the build wire one chunk into both loaders.
- `src/i18n/` — every user-visible string, and the formatters that turn statistics into text.
- `src/styles/` — CSS. `tokens.css` holds every colour and shared measure; other files use `var(--…)` only. `content.css` is the page stylesheet (tokens, `@property`, styles on YouTube's own nodes); `surface.css` lists every stylesheet that renders inside the shadow roots, and a new component stylesheet is added there, not imported by its component.
- `src/testing/` — helpers used only by tests (a `chrome.*` mock). Never imported by production modules.
- `scripts/` — the checks (`guards/`), the knip wrapper, the local ESLint rule (`no-comments`) and the `commit-msg` hook (`hooks/`, switched on by `npm install`).
- `docs/` — plan, open threads, things that look removable but are not, and `fixtures/` for reference material no tool reads.

Every folder has an `index.ts` that only re-exports (`export *`). Import a unit
through its folder (`../core`), never through a deep path.

## Screens: computers only

The extension targets laptops and larger screens, not phones or tablets. This
replaces the global rule about screenshots at 375 and 1440 px.

- Design and check at widths from 1280 to 1920 px.
- At about 960 px (half of a laptop screen) nothing may break, but it is not
  polished further.
- Narrower widths are not checked and no work goes into them.

## Golden rule: the instrument answers in one frame

Absolute, and above every other goal. When playback reaches a point, or
anything else gives the neck or the piano something to show, all of it is on
screen at once: one render pass, one commit, before the next paint.

- What is drawn is computed during render from the current state. No
  `useEffect` or `useLayoutEffect` that sets state or writes a store on the way
  from a point to the pixels.
- The point expected next is drawn ahead in a standby board (`useBoardSlots`,
  `upcomingPointId`), painted but invisible. Reaching it only swaps which board
  is shown: nothing is rendered, built or restyled inside either. A point
  nobody expected updates the shown board in one pass.
- A change of point never remounts a board or a part of it (no `key` that
  changes with the point, chord or shape).
- No transition, delay, animation, lazy load or async step on the appearance of
  notes or position markers.
- No `:has()` on the instrument's ancestors, and no attribute or custom
  property changed on them at the swap: either restyles the whole neck.
- A callback ref that sets state has a stable identity.
- A change on this path is measured with the CPU throttled, not judged by eye.
- Guarded by `packages/instrument/.../GuitarFretboard.renders.test.tsx` and
  `src/components/PageInstrument/PageInstrument.test.tsx`. A change on this path
  extends these tests; neither is ever loosened to let a change through.

## Before you change anything

- Read a file before editing it. Grep for every caller before modifying a function.
- Healthy code takes priority over the current task. Fix the cause, not the symptom; park the current task and record where in `docs/OPEN_THREADS.md`.
- Check every file you edit against these conventions without being asked.
- Check `docs/KEEP.md` before removing anything that looks orphaned.

## The instrument package

`packages/instrument` is `@patryk/instrument` (neck, piano, chord dial, theory),
an npm workspace of this repository. It was copied from `guitar-shape-lib` at
commit 06bb2754 and is developed here; that repository is never edited or
consulted for changes.

- It is styled with styled-components and imports through `#`; its styled parts
  live in `parts.ts`, its tables in `data/` under names in capitals. Everything
  else follows the rules for `src/`, and every check reads it too.
- It never imports from `src/`. Inside it `data` knows nothing, `utils` only
  `data`, and shared hooks do not know the components.
- `npm test` runs its tests after ours, `npm run typecheck` checks it with the same settings.
- Our look is still set as values of its custom properties in
  `src/styles/tokens.css` where a property exists. Where one does not, change
  the package.

## Writing code

- One source of truth. If a function already does the thing, use it; never add a parallel version.
- No comments in production code or tests, not even "why" comments. Restructure or rename instead. Rationale goes in the commit message body. Tooling directives (`eslint-disable`) are fine.
- No magic values. Every meaningful number or string lives in a named constant.
- UI modules are markup plus calls into `core`/`player`/`storage`. Logic over ~15 lines moves to a helper. A module over ~150 lines is split.
- Pure logic outside UI, no hidden reads of global state where an argument would do, side effects at the edges.
- Named exports only. Imports in fixed groups (node/vite → third-party → project folders → local), alphabetical within each group; `eslint --fix` enforces this.
- Colours only through tokens in `src/styles/tokens.css`; `npm run lint:css` fails on a raw colour anywhere else. Before touching `src/styles` or designing a new surface, read the `ui-tokens` skill.
- UI text only through `src/i18n`. The UI language is English; fix spelling and grammar silently.
- The UI looks like real musical hardware (Real UI): read `docs/REAL_UI.md` before touching anything visual.
- Do not resurrect mechanisms the project deliberately removed, even under a different name.
- Bump `version` in `manifest.json` with every change (patch for fixes, minor for features).

## Tests

- Every module in `src/core` and every helper has a test file next to it (`*.test.ts`).
- DOM modules are tested in jsdom with `// @vitest-environment jsdom` on the first line and `installChromeMock()` from `src/testing`. The default environment is node.
- Order: change → user confirms → tests. Do not freeze unconfirmed behaviour in tests. Say plainly: "when you confirm this works as expected, I'll write the tests."
- A test must be able to fail: break the code, watch it go red, restore.
- Answer questions about domain logic by running the code (throwaway test), not from memory. A probe either becomes a named test or is deleted.

## Verification

- `npm run check` covers all of `src`; confirm `tsconfig.json` includes still match after moving files.
- After touching `src/sync`, `src/store` or any barrel, run `npm run build`: it fails if the Firebase SDK got into a chunk the page loads. A barrel that re-exports `sync/firebase` drags ~160 KB of SDK onto every YouTube page.
- Report faithfully: failed tests are shown, skipped steps are named, done means verified.

## Git

- Commit each finished, verified change yourself, without asking; one change = one commit. The user is the sole author; no `Co-Authored-By`, no AI attribution, never Claude as author, co-author or contributor.
- Subject: short, sentence case, ends with `(vX.Y.Z)`. Body: prose explaining what was wrong and the non-obvious reasoning — the code has no comments, so the log is the explanatory record.
- The `commit-msg` hook refuses a subject whose version is not the staged `manifest.json`, a version that did not go up, and attribution lines.
- Write the message to a file and use `git commit -F`. Stage by naming each path.

## Finishing a task

1. Simplification pass over your own files.
2. Tests for every helper you added or changed (make each go red once).
3. Logic out of UI modules; no magic values.
4. Walk the diff against these rules and name what you checked.
5. `npm run check` green, then commit and report. Never push unless told.
