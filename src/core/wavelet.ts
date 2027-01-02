export const BINS_PER_OCTAVE = 36;
export const WAVELET_CYCLES = 1 / (2 ** (1 / BINS_PER_OCTAVE) - 1);

export interface Wavelet {
  real: Float32Array;
  imag: Float32Array;
  half: number;
  length: number;
}

export function waveletAt(hz: number, sampleRate: number): Wavelet {
  const length = (WAVELET_CYCLES * sampleRate) / hz;
  const half = Math.floor(length / 2);
  const window = Float32Array.from(
    { length: 2 * half + 1 },
    (_, i) => 0.5 + 0.5 * Math.cos((2 * Math.PI * (i - half)) / length),
  );
  const gain = Math.sqrt(length) / window.reduce((sum, value) => sum + value, 0);
  const angle = (i: number): number => (2 * Math.PI * hz * (i - half)) / sampleRate;
  return {
    real: window.map((value, i) => value * gain * Math.cos(angle(i))),
    imag: window.map((value, i) => value * gain * Math.sin(angle(i))),
    half,
    length,
  };
}

export function waveletResponse(
  { real, imag, half }: Wavelet,
  samples: Float32Array,
  center: number,
): number {
  const from = Math.max(-half, -center);
  const to = Math.min(half, samples.length - 1 - center);
  let re = 0;
  let im = 0;
  for (let n = from; n <= to; n++) {
    const value = samples[center + n] ?? 0;
    re += value * (real[n + half] ?? 0);
    im += value * (imag[n + half] ?? 0);
  }
  return Math.sqrt(re * re + im * im);
}

export function waveletSpectrum({ real, imag, half }: Wavelet, bin: number, size: number): number {
  let re = 0;
  let im = 0;
  for (let n = -half; n <= half; n++) {
    const angle = (2 * Math.PI * bin * n) / size;
    const a = real[n + half] ?? 0;
    const b = imag[n + half] ?? 0;
    re += a * Math.cos(angle) + b * Math.sin(angle);
    im += b * Math.cos(angle) - a * Math.sin(angle);
  }
  return Math.hypot(re, im);
}
