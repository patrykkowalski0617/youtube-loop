import { halfRate } from "./halfRate";
import { PITCH_COUNT } from "./pitch";
import { HANN_AMPLITUDE_GAIN, spectrumReader } from "./spectrum";
import {
  BINS_PER_OCTAVE,
  WAVELET_CYCLES,
  waveletAt,
  waveletResponse,
  waveletSpectrum,
} from "./wavelet";

export const PITCH_SAMPLE_RATE = 22050;
export const PITCH_HOP = 512;
export const PITCH_FRAMES_PER_SECOND = PITCH_SAMPLE_RATE / PITCH_HOP;
export const PITCH_BINS = 252;
const LOWEST_HZ = 440 * 2 ** (-45 / 12);
const SHORT_FFT_SIZE = 2 * PITCH_HOP;
const SHORT_REACH_BINS = 12;
const LOWEST_RATE_SHARE = 0.19;

export const pitchFrameCount = (sampleCount: number): number =>
  Math.floor(sampleCount / PITCH_HOP) + 1;

const binHz = (bin: number, tuning: number): number =>
  LOWEST_HZ * 2 ** (tuning / PITCH_COUNT + bin / BINS_PER_OCTAVE);

const isShort = (hz: number): boolean =>
  2 ** Math.ceil(Math.log2((WAVELET_CYCLES * PITCH_SAMPLE_RATE) / hz)) < SHORT_FFT_SIZE;

function writeLongBins(
  out: Float32Array,
  samples: Float32Array,
  hzOf: number[],
  frames: number,
): void {
  let audio = samples;
  let rate = PITCH_SAMPLE_RATE;
  let hop = PITCH_HOP;
  for (let bin = hzOf.length - 1; bin >= 0; bin--) {
    const hz = hzOf[bin] ?? 0;
    while (hz < LOWEST_RATE_SHARE * rate && hop > 1) {
      audio = halfRate(audio);
      rate /= 2;
      hop /= 2;
    }
    const wavelet = waveletAt(hz, rate);
    const gain = Math.sqrt(PITCH_SAMPLE_RATE / rate);
    for (let frame = 0; frame < frames; frame++)
      out[frame * PITCH_BINS + bin] = waveletResponse(wavelet, audio, frame * hop) * gain;
  }
}

function writeShortBins(
  out: Float32Array,
  samples: Float32Array,
  bins: { bin: number; hz: number }[],
  frames: number,
): void {
  const read = spectrumReader(SHORT_FFT_SIZE);
  const scale = SHORT_FFT_SIZE / HANN_AMPLITUDE_GAIN / Math.sqrt(SHORT_FFT_SIZE);
  const kernels = bins.map(({ bin, hz }) => {
    const wavelet = waveletAt(hz, PITCH_SAMPLE_RATE);
    const center = (hz * SHORT_FFT_SIZE) / PITCH_SAMPLE_RATE;
    const first = Math.max(1, Math.floor(center - SHORT_REACH_BINS));
    const last = Math.min(SHORT_FFT_SIZE / 2 - 1, Math.floor(center + SHORT_REACH_BINS));
    const norm = (Math.sqrt(wavelet.length) / SHORT_FFT_SIZE) * scale;
    const weights = Float32Array.from(
      { length: last - first + 1 },
      (_, i) => waveletSpectrum(wavelet, first + i, SHORT_FFT_SIZE) * norm,
    );
    return { bin, first, weights };
  });
  for (let frame = 0; frame < frames; frame++) {
    const magnitude = read(samples, frame * PITCH_HOP);
    for (const { bin, first, weights } of kernels)
      out[frame * PITCH_BINS + bin] = weights.reduce(
        (sum, weight, i) => sum + weight * (magnitude[first + i] ?? 0),
        0,
      );
  }
}

export function constantQ(samples: Float32Array, tuning: number): Float32Array {
  const frames = pitchFrameCount(samples.length);
  const out = new Float32Array(frames * PITCH_BINS);
  const bins = Array.from({ length: PITCH_BINS }, (_, bin) => ({ bin, hz: binHz(bin, tuning) }));
  const long = bins.filter(({ hz }) => !isShort(hz)).map(({ hz }) => hz);
  writeLongBins(out, samples, long, frames);
  writeShortBins(out, samples, bins.slice(long.length), frames);
  return out;
}
