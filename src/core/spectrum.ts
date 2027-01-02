import { fft } from "./fft";

export const HANN_AMPLITUDE_GAIN = 4;

export type SpectrumReader = (samples: Float32Array, center: number) => Float32Array;

export function spectrumReader(size: number): SpectrumReader {
  const window = Float64Array.from(
    { length: size },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size),
  );
  const real = new Float64Array(size);
  const imag = new Float64Array(size);
  const magnitude = new Float32Array(size / 2);
  return (samples, center) => {
    const start = Math.round(center) - size / 2;
    for (let i = 0; i < size; i++) real[i] = (samples[start + i] ?? 0) * (window[i] ?? 0);
    imag.fill(0);
    fft(real, imag);
    for (let i = 0; i < magnitude.length; i++) {
      const [re, im] = [real[i] ?? 0, imag[i] ?? 0];
      magnitude[i] = (Math.sqrt(re * re + im * im) * HANN_AMPLITUDE_GAIN) / size;
    }
    return magnitude;
  };
}
