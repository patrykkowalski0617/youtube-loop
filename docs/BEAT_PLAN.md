# Beat and chord plan

Goal: the extension pins chord changes to the right place in a video. Nearest goal: it can
hear the video and find the beat.

Status: S1 to S3 built on 2026-12-31 (v3.33.0), waiting for the user's check. See As built.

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

## As built

| id  | what was chosen                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------- |
| K1  | A2 works: the page-world script keeps what the player appends, the video is sought to the end while paused.       |
| K2  | B2 with the official `small0` checkpoint exported to ONNX (`src/audio/beat.onnx`, MIT), in an extension iframe.   |
| K3  | The model's peak picking is replaced by tempo tracking; one constant tempo is used when it fits nearly as well.   |
| K4  | Ads are told apart by the duration each audio stream declares: the player reports the video's id while one plays. |
| K5  | Points snap to beats when added or dragged; Alt drags freely.                                                     |
| K6  | The grid is divided evenly between beats: 1, 2, 4 or 8 parts (1/4 to 1/32). Snapping and the click follow it.     |
| K7  | The page-world script is built as `.iife.ts`: the ordinary loader imports it late, after audio can be appended.   |
| K8  | The analyzer frame is a transparent pixel: Chrome starves a `hidden` cross-origin frame and decoding took ~100x.  |

The division is a user preference, not part of a video's grid. Parts are not detected in the
recording, so swing and triplet feel are not followed: a ternary song needs a 3-part division,
which is not there yet. Chords change on a beat far more often than between beats, so 1/4 is
the default.

Checked in headless Chrome against a local stand-in for the watch page, feeding a recorded
306 s audio stream through MediaSource. Not checked on youtube.com itself: a browser that
announces automation stops buffering there after about a minute.

The model was exported with `torch.onnx.export` (opset 17, legacy exporter, input `spect`
of shape 1 x 1500 x 128, outputs `beat` and `downbeat` after a sigmoid). `core/logMel.ts`
reproduces the checkpoint's spectrogram and `core/modelChunks.ts` its chunking.

Still open: S4 and S5 (chords), and tests for the new modules once the behaviour is confirmed.
