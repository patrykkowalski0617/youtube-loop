# Beat and chord plan

Goal: the extension pins chord changes to the right place in a video. Nearest goal: it can
hear the video and find the beat.

Status: proposed on 2026-12-29, not started.

## P1. Hearing the audio

| id  | way                                                                     | user has to press play | verdict                                             |
| --- | ----------------------------------------------------------------------- | ---------------------- | --------------------------------------------------- |
| A1  | Request the audio stream from YouTube ourselves, the way downloaders do | no                     | Rejected.                                           |
| A2  | Read the audio the player itself loads (`SourceBuffer.appendBuffer`)    | no                     | Try first.                                          |
| A3  | Listen while the video plays (`createMediaElementSource`)               | yes                    | Fallback. A looped fragment is heard on first pass. |

A1 needs YouTube's proof-of-origin tokens, breaks when YouTube changes its player, goes
against the YouTube terms of service and can get the extension rejected by the Chrome Web
Store.

A2 asks YouTube for nothing extra and stores no audio file. Reading the stream may still be
against the terms of service.

Audio is decoded in memory and dropped. Only beat times are stored.

## P2. Finding the beat

| id  | way                                                           | size              | finds bar starts |
| --- | ------------------------------------------------------------- | ----------------- | ---------------- |
| B1  | Onset strength, autocorrelation and dynamic programming, ours | a few KB          | no               |
| B2  | Beat This! small model (MIT) on `onnxruntime-web`             | 10 MB and runtime | yes              |

Both are measured on the same songs before one is chosen.

## Stages

| id  | stage                                                 | done when                                                                                  |
| --- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| S1  | Capture spike (A2), throwaway branch                  | A 4-minute song is decoded in under 30 s without the user playing it, in Chrome and Opera. |
| S2  | Beat spike (B1 and B2), clicks laid over the music    | On 4 of 5 songs the user hears the clicks on the beat.                                     |
| S3  | Beats in the extension: stored per video, on timeline | Beats show up on a new video; the user can shift them and halve or double the tempo.       |
| S4  | Chords pinned to beats by hand                        | A chord change shows at its beat during playback, at any speed.                            |
| S5  | Automatic chords, editable                            | Planned after S4.                                                                          |

S1 failing moves S3 to A3. S2 can start with audio captured by A3 and does not wait for S1.

## Not verified yet

| id  | question                                                                                      | settled in |
| --- | --------------------------------------------------------------------------------------------- | ---------- |
| U1  | How far ahead the player loads, and whether muted seeking makes it load the rest fast enough. | S1         |
| U2  | Whether the player appends audio from a worker, out of reach of a page-world script.          | S1         |
| U3  | Whether CRXJS builds a `world: "MAIN"` content script that runs before the player starts.     | S1         |
| U4  | What ads do to the captured stream.                                                           | S1         |
| U5  | Where B2 can run: offscreen document in Opera, or an extension iframe; needs a CSP with WASM. | S2, S3     |
| U6  | How long B1 and B2 take on one song.                                                          | S2         |

Protected (DRM) videos are out of scope.
