export const MEL_SAMPLE_RATE = 22050;
export const MEL_BANDS = 128;
const FFT_SIZE = 1024;
const HOP = 441;
const BINS = FFT_SIZE / 2 + 1;
const MIN_HZ = 30;
const MAX_HZ = 11000;
const GAIN = 1000;
const SLANEY_LINEAR_HZ = 200 / 3;
const SLANEY_BREAK_HZ = 1000;
const SLANEY_BREAK_MEL = SLANEY_BREAK_HZ / SLANEY_LINEAR_HZ;
const SLANEY_LOG_STEP = Math.log(6.4) / 27;

const hzToMel = (hz: number): number =>
  hz < SLANEY_BREAK_HZ
    ? hz / SLANEY_LINEAR_HZ
    : SLANEY_BREAK_MEL + Math.log(hz / SLANEY_BREAK_HZ) / SLANEY_LOG_STEP;

const melToHz = (mel: number): number =>
  mel < SLANEY_BREAK_MEL
    ? mel * SLANEY_LINEAR_HZ
    : SLANEY_BREAK_HZ * Math.exp(SLANEY_LOG_STEP * (mel - SLANEY_BREAK_MEL));

interface Band {
  first: number;
  weights: Float32Array;
}

function melBands(): Band[] {
  const low = hzToMel(MIN_HZ);
  const step = (hzToMel(MAX_HZ) - low) / (MEL_BANDS + 1);
  const edges = Array.from({ length: MEL_BANDS + 2 }, (_, i) => melToHz(low + i * step));
  const binHz = MEL_SAMPLE_RATE / FFT_SIZE;
  return Array.from({ length: MEL_BANDS }, (_, band) => {
    const [left = 0, center = 0, right = 0] = edges.slice(band, band + 3);
    const first = Math.ceil(left / binHz);
    const count = Math.max(0, Math.floor(right / binHz) - first + 1);
    const weights = Float32Array.from({ length: count }, (_, i) => {
      const hz = (first + i) * binHz;
      return Math.max(0, Math.min((hz - left) / (center - left), (right - hz) / (right - center)));
    });
    return { first, weights };
  });
}

function reverseBits(real: Float64Array, imag: Float64Array): void {
  for (let i = 1, j = 0; i < real.length; i++) {
    let bit = real.length >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j] ?? 0, real[i] ?? 0];
      [imag[i], imag[j]] = [imag[j] ?? 0, imag[i] ?? 0];
    }
  }
}

function fft(real: Float64Array, imag: Float64Array): void {
  reverseBits(real, imag);
  for (let length = 2; length <= real.length; length <<= 1) {
    const angle = (-2 * Math.PI) / length;
    const half = length >> 1;
    for (let k = 0; k < half; k++) {
      const cos = Math.cos(angle * k);
      const sin = Math.sin(angle * k);
      for (let a = k; a < real.length; a += length) {
        const b = a + half;
        const re = (real[b] ?? 0) * cos - (imag[b] ?? 0) * sin;
        const im = (real[b] ?? 0) * sin + (imag[b] ?? 0) * cos;
        real[b] = (real[a] ?? 0) - re;
        imag[b] = (imag[a] ?? 0) - im;
        real[a] = (real[a] ?? 0) + re;
        imag[a] = (imag[a] ?? 0) + im;
      }
    }
  }
}

function mirrored(samples: Float32Array, index: number): number {
  const last = samples.length - 1;
  const at = index < 0 ? -index : index > last ? 2 * last - index : index;
  return samples[at] ?? 0;
}

export const melFrameCount = (sampleCount: number): number => Math.floor(sampleCount / HOP) + 1;

export function logMel(samples: Float32Array): Float32Array {
  const frames = melFrameCount(samples.length);
  const bands = melBands();
  const window = Float64Array.from(
    { length: FFT_SIZE },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FFT_SIZE),
  );
  const out = new Float32Array(frames * MEL_BANDS);
  const real = new Float64Array(FFT_SIZE);
  const imag = new Float64Array(FFT_SIZE);
  const magnitude = new Float64Array(BINS);
  const scale = 1 / Math.sqrt(FFT_SIZE);
  for (let frame = 0; frame < frames; frame++) {
    const start = frame * HOP - FFT_SIZE / 2;
    for (let i = 0; i < FFT_SIZE; i++) real[i] = mirrored(samples, start + i) * (window[i] ?? 0);
    imag.fill(0);
    fft(real, imag);
    for (let i = 0; i < BINS; i++) magnitude[i] = Math.hypot(real[i] ?? 0, imag[i] ?? 0) * scale;
    bands.forEach(({ first, weights }, band) => {
      const energy = weights.reduce((sum, w, i) => sum + w * (magnitude[first + i] ?? 0), 0);
      out[frame * MEL_BANDS + band] = Math.log1p(GAIN * energy);
    });
  }
  return out;
}
