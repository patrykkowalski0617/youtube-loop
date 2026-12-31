import { dividedBeats } from "../core";

import { runtime } from "./runtime";
import { playerState, setPlayerState } from "./store";

const TICK_MS = 25;
const LOOKAHEAD_SECONDS = 0.15;
const CLICK_SECONDS = 0.04;
const CLICK_HZ = 1000;
const BAR_CLICK_HZ = 1500;
const CLICK_LEVEL = 0.4;
const PART_CLICK_HZ = 700;
const PART_CLICK_LEVEL = 0.15;
const SILENCE = 0.001;

let context: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
let scheduledUntil: number | null = null;

interface Voice {
  frequency: number;
  volume: number;
}

const BAR_VOICE: Voice = { frequency: BAR_CLICK_HZ, volume: CLICK_LEVEL };
const BEAT_VOICE: Voice = { frequency: CLICK_HZ, volume: CLICK_LEVEL };
const PART_VOICE: Voice = { frequency: PART_CLICK_HZ, volume: PART_CLICK_LEVEL };

function click(audio: AudioContext, delay: number, { frequency, volume }: Voice): void {
  const at = audio.currentTime + delay;
  const tone = audio.createOscillator();
  const level = audio.createGain();
  tone.frequency.value = frequency;
  level.gain.setValueAtTime(volume, at);
  level.gain.exponentialRampToValueAtTime(SILENCE, at + CLICK_SECONDS);
  tone.connect(level).connect(audio.destination);
  tone.start(at);
  tone.stop(at + CLICK_SECONDS);
}

function schedule(audio: AudioContext): void {
  const { video } = runtime;
  const grid = playerState().settings.grid;
  if (!video || !grid || video.paused || runtime.listening) {
    scheduledUntil = null;
    return;
  }
  const now = video.currentTime;
  const rate = video.playbackRate || 1;
  const horizon = now + LOOKAHEAD_SECONDS * rate;
  const continuing =
    scheduledUntil !== null && scheduledUntil >= now && scheduledUntil <= horizon + TICK_MS / 1000;
  const from = continuing ? (scheduledUntil ?? now) : now;
  const accents = new Set(grid.downbeats);
  const beats = new Set(grid.beats);
  for (const line of dividedBeats(grid.beats, playerState().global.beatDivision)) {
    if (line <= from || line > horizon) continue;
    const voice = accents.has(line) ? BAR_VOICE : beats.has(line) ? BEAT_VOICE : PART_VOICE;
    click(audio, (line - now) / rate, voice);
  }
  scheduledUntil = horizon;
}

export function setClicking(clicking: boolean): void {
  clearInterval(timer);
  scheduledUntil = null;
  setPlayerState({ clicking });
  if (!clicking) return;
  context ??= new AudioContext();
  const audio = context;
  void audio.resume();
  timer = setInterval(() => {
    schedule(audio);
  }, TICK_MS);
}
