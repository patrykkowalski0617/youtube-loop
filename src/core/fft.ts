interface Turns {
  cos: Float64Array;
  sin: Float64Array;
}

const knownTurns = new Map<number, Turns>();

function turnsOf(size: number): Turns {
  const known = knownTurns.get(size);
  if (known) return known;
  const turns = { cos: new Float64Array(size), sin: new Float64Array(size) };
  for (let half = 1; half < size; half <<= 1) {
    const angle = -Math.PI / half;
    for (let k = 0; k < half; k++) {
      turns.cos[half + k] = Math.cos(angle * k);
      turns.sin[half + k] = Math.sin(angle * k);
    }
  }
  knownTurns.set(size, turns);
  return turns;
}

function reverseBits(real: Float64Array, imag: Float64Array): void {
  for (let i = 1, j = 0; i < real.length; i++) {
    let bit = real.length >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const [re, im] = [real[i] ?? 0, imag[i] ?? 0];
      real[i] = real[j] ?? 0;
      imag[i] = imag[j] ?? 0;
      real[j] = re;
      imag[j] = im;
    }
  }
}

export function fft(real: Float64Array, imag: Float64Array): void {
  const size = real.length;
  const turns = turnsOf(size);
  reverseBits(real, imag);
  for (let half = 1; half < size; half <<= 1) {
    for (let k = 0; k < half; k++) {
      const cos = turns.cos[half + k] ?? 0;
      const sin = turns.sin[half + k] ?? 0;
      for (let a = k; a < size; a += 2 * half) {
        const b = a + half;
        const [realB, imagB] = [real[b] ?? 0, imag[b] ?? 0];
        const re = realB * cos - imagB * sin;
        const im = realB * sin + imagB * cos;
        const [realA, imagA] = [real[a] ?? 0, imag[a] ?? 0];
        real[b] = realA - re;
        imag[b] = imagA - im;
        real[a] = realA + re;
        imag[a] = imagA + im;
      }
    }
  }
}
