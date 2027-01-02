# Refactoring plan: cure and vaccine

Goal: bring the code to the quality the rules in `CLAUDE.md` describe, and make
each problem found here unable to come back unnoticed. Measured on 2027-01-02
between v3.66.1 and v3.66.4. Status: accepted by the
user and carried out on 2027-01-02, in v3.68.1 to v3.68.25. What is below is the
record of it; the rules that came out of it are in `CLAUDE.md`.

## The rule of this plan

A problem is closed only when it has both:

- **the cure**: the code is put in order without changing how the extension behaves, except for the bugs P1 to P7;
- **the vaccine**: an automatic guard (V1 to V9) that fails if the problem returns. Each guard is proven by reintroducing the problem once and watching it go red.

A rule that only a person or an assistant has to remember is not a vaccine.
Where old code cannot meet a new guard at once, the exceptions go into a
baseline list that may only shrink: a new entry fails, and so does an entry that
is no longer needed.

## What was found

### Bugs

Fixing these changes what the extension does in those situations. The user
approved all seven (Q4) as the only exception to the rule that behaviour stays
as it is.

P1 to P5 were reproduced with throwaway tests. P6 and P7 come from reading the code.

| id  | problem                                                                                                                                                                                | where                                            |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| P1  | A failed write (for example a full quota) is reported as success: `chrome.runtime.lastError` is never read. Practice data can be lost with no sign of it.                              | `storage/chromeStorage.ts`                       |
| P2  | A video removed while a sync is running loses its tombstone, so the cloud copy can bring it back.                                                                                      | `sync/engine.ts`, `storage/localMirror.ts`       |
| P3  | An edit made while another push is running is not queued. It reaches the cloud only after a later edit of that video or the next full sync.                                            | `background/serviceWorker.ts` (`applyingRemote`) |
| P4  | Moving to another video while the song is being listened to pauses the new video.                                                                                                      | `player/beatListening.ts`, `player/hearing.ts`   |
| P5  | On a cold load every page mutation starts another `init()` until the first one finishes: 5 mutations gave 6 parallel runs.                                                             | `content/index.ts`                               |
| P6  | The audio tap keeps every `MediaSource` of the tab in `sourceUrls` and never lets go. Past 200 MB it drops audio silently, so an incomplete recording is analysed as if it were whole. | `audio/beatAudioTap.iife.ts`                     |
| P7  | There is no error boundary: one exception while rendering takes down every window of the extension.                                                                                    | `App/`                                           |

### Missing tests

There are 866 tests in `src`, all passing, and 725 in the package (one timed out
under load and passed alone). Line coverage is 73.6% in `src` and at least 83% in
the package. The gaps are concentrated:

| id  | area                                                                                                                         | lines covered |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------- |
| P8  | `src/audio`: decoding, models, workers, messages with the analyser                                                           | 4.6%          |
| P9  | `src/background`                                                                                                             | 6.3%          |
| P10 | `src/sync`: the engine itself is at 0%                                                                                       | 35.2%         |
| P11 | `src/core`: 41 of 82 files have no test file of their own, and the uncovered ones are mostly beat and chord recognition      | 64.1%         |
| P12 | `src/player`: `hearing`, `beatListening`, `pointActions`, `windowToggle`                                                     | 80.1%         |
| P13 | Gestures: `useSwapDrag`, `usePointDrag`, `useRepsDrag`; in the package `useSegmentRangeDrag` and `useFretboardCenteredRange` | 6 to 45%      |

### Duplication and structure

Copied text is only 0.32% of the code. The real duplication is the same
knowledge written again in several places, which a copy detector does not see.

| id  | problem                                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P14 | Music theory: `PITCH_COUNT = 12` in 12 files, `TRIADS` in 2, the list of chord families in 2, `START_TOLERANCE_BARS` in 3.                                                                                                                                                     |
| P15 | The same most-likely-path algorithm three times (`chordChain`, `tonalCentre`, `barChain`), each with its own `indexOfLargest`.                                                                                                                                                 |
| P16 | Dragging written from scratch in `usePointDrag`, `useRepsDrag`, `scrubbable`, `useSwapDrag` and `ui/drag`.                                                                                                                                                                     |
| P17 | Small repeats: the enter/escape/blur field in `RenameField` and `TagEditor`, `ENTER_KEY` and `TRASH_ICON` in 4 files each, `swallow` in several, the video selector in 2.                                                                                                      |
| P18 | CSS: the list of raised keys written twice in `hardware.css`, twin blocks in `Panel.css`, near-identical rules in `InstrumentDoor.css`. Candidates for removal, to be confirmed one by one: 8 tokens and 4 strings (`noPractice`, `pickPoint`, `chordFirst`, `filterHeading`). |
| P19 | `player/actions.ts` has 496 lines and holds settings, speed, tags, library, windows and video loading. The 150-line limit covers only `.tsx`.                                                                                                                                  |
| P20 | Three import cycles, all running through `player/store` and `player/marks`.                                                                                                                                                                                                    |
| P21 | `packages/instrument` is outside ESLint, Prettier, knip and the structure check: 57 errors under stricter settings taken from our `tsconfig.json`, 49 exports nothing outside their file uses, 1 unused file, 5 `.tsx` files over 150 lines.                                   |

### Process

| id  | problem                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P22 | Each of the two test suites took 5 to 7 minutes on this 4-core machine, measured next to other work. About 60% of that is starting jsdom. Slow checks get skipped. |
| P23 | "Firebase stays out of the content script" is checked by hand. It held in the v3.66.1 build.                                                                       |
| P24 | `package.json` says 3.5.0 while the manifest is at 3.66.x, and `CHANGELOG.md` stops at 2.25.2.                                                                     |
| P25 | `npm audit` reports high-severity advisories in `@grpc/grpc-js` (through Firebase) and `re2js`. Whether either reaches the bundle has not been checked.            |

## The vaccines

| id  | guard                                                                                                                                                                                   | protects against |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| V1  | Coverage thresholds per folder in `vitest.config.ts`, set to today's level and raised after every stage, never lowered.                                                                 | P8 to P13        |
| V2  | The structure check requires a test next to every file in `core`, `storage`, `sync`, `player`, `helpers/` and `hooks/`, with a shrinking baseline.                                      | P8 to P13        |
| V3  | `dependency-cruiser`: no cycles, layers as in `CLAUDE.md`. ESLint: `chrome.*`, `document` and YouTube selectors only in their folders.                                                  | P17, P20         |
| V4  | `jscpd` with a threshold, plus our own check for what it misses: the same named constant with the same value in more than one file.                                                     | P14 to P17       |
| V5  | `max-lines` for `.ts` too, and the package under the same ESLint, Prettier, knip and TypeScript settings.                                                                               | P19, P21         |
| V6  | A check for unused tokens, CSS classes and strings, and for repeated selector lists.                                                                                                    | P18              |
| V7  | Test doubles that can fail: a `chrome.storage` mock with errors and delays, and a Firestore fake. Today's mock always succeeds at once, so tests could not show P1 to P3. Closes T15.   | P1 to P5         |
| V8  | `npm run check:bundle` after every build and in CI: no Firebase in the content script, one copy of React, a size limit. CI also runs `npm audit`.                                       | P23, P25         |
| V9  | A `commit-msg` hook: the version in the subject equals the manifest, which is newer than the last commit (`package.json` has no version any more), and there is no attribution trailer. | P24              |

P6, P7 and P22 get their own guards: a test of the tap with several videos and
an oversized one, a test that a throwing window leaves the others standing, and
a time limit on the quick check in CI.

The one-frame golden rule keeps its render tests. They run after every step
that touches the instrument, and no step may loosen them.

## Stages

Every step is its own commit with a version bump, and `npm run check` is green after each.

| id  | stage                          | what happens                                                                                                                                                                                                     | done when                                                                       |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| S0  | Clean start (done)             | Work in progress from other sessions is committed. `npm run check` split into a quick part (static checks and tests related to the change) and a full part that runs in parallel; fewer files start jsdom (P22). | The quick part takes under two minutes, the full one half of today's time.      |
| S1  | Bugs (done)                    | V7 first, then P1 to P7, each starting from a red test. P1 adds a message that saving failed; P6 reports a recording that is too long instead of analysing part of it.                                           | Every bug has a named, green test.                                              |
| S2  | Guards at today's level (done) | V1 to V6, V8 and V9 switched on with baselines, before any larger refactoring, so that it cannot make anything worse.                                                                                            | Each guard has been seen red once; CI runs V1 to V6 and V8.                     |
| S3  | Missing tests (done)           | `sync` and `background`, then `player`, then recognition in `core` (short synthetic signals with a clear answer), then `audio` messages and gestures.                                                            | `core`, `storage`, `sync` and `player` at 90% of lines or more, `audio` at 60%. |
| S4  | One source of truth (done)     | P14 to P18: `core/pitch`, one path algorithm, one drag primitive, one inline text field, CSS. Recognition must give identical results before and after; CSS goes through `npm run css:compare`.                  | The V4 and V6 baselines are empty.                                              |
| S5  | Structure (done)               | P19 and P20: `actions.ts` split by topic, and `player/marks` no longer in a cycle with `store`. Includes the rename in T26.                                                                                      | No cycles; no `.ts` file over the limit except dictionaries.                    |
| S6  | Instrument package (done)      | Shape Picker is removed first. Then P21: automatic fixes as a separate commit, types, dead exports and tests for the two range hooks. Rendering measured with a throttled CPU before and after.                  | The package passes the same checks as `src`.                                    |
| S7  | Close (done)                   | P24, P25. `CLAUDE.md` and `/finish` point to the guards instead of repeating them by hand, and the baselines are removed.                                                                                        | Every P has its cure and its vaccine.                                           |

S7 added two checks that were not planned. `check:advisories` closes P25.
`check:extension` opens the finished extension in Chrome: a newer Vite took away
a function name that styled-components needs, which broke the neck in the built
extension while every test passed. `CHANGELOG.md` is gone (P24): the git log says
the same and the hook keeps its versions right.

S0 missed one target: `npm run check:quick` takes about two and a half minutes
after a change in `core`, because nearly every test depends on it.

S3 comes before S4 on purpose: recognition code is not merged until tests can
show that its results did not change.

Recognition is still being improved, so its permanent tests check what must stay
true of any good version, not today's exact output on a real song. Exact output
is compared only before and after each step of S4, and that comparison is not
kept. Recognition files are touched only when no other session is changing them.

## Not in this plan

- New features and changes of appearance.
- T7, T9 and T18: they still wait for their own conditions.
- Mutation testing as a permanent tool: too slow here. Breaking the code by hand for each new test stays the rule.

## Answers from the user

| id  | question                                                                  | answer                                                                                                |
| --- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Q1  | Does beat and chord recognition behave as it should?                      | Very well, but not without mistakes; it is still being improved.                                      |
| Q2  | Can Shape Picker be removed?                                              | Yes.                                                                                                  |
| Q3  | Is the plan accepted?                                                     | Yes, after v3.68.0 is released, committed and pushed. The behaviour of the extension does not change. |
| Q4  | Which of the bugs P1 to P7 may be fixed, although that changes behaviour? | All of them.                                                                                          |
