/**
 * ofdmMath.ts — Pure OFDM signal processing functions.
 * No React, no side effects. All outputs are deterministic given the same inputs.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Complex {
  re: number;
  im: number;
}

// Carrier classification (matches SpectrogramView.tsx)
const PILOT_POSITIONS = new Set([-21, -7, 7, 21]);

/** Map relative subcarrier index (-32..31) to FFT bin index (0..63). */
function relToFftBin(rel: number): number {
  return rel < 0 ? 64 + rel : rel;
}

/** Returns true if relative index is in guard band or DC. */
function isGuardOrDC(rel: number): boolean {
  return rel < -26 || rel > 25 || rel === 0;
}

/** Ordered list of data carrier relative indices. */
const DATA_POSITIONS: number[] = (() => {
  const positions: number[] = [];
  for (let i = -26; i <= 25; i++) {
    if (i === 0) continue;
    if (PILOT_POSITIONS.has(i)) continue;
    positions.push(i);
  }
  return positions;
})();

// DATA_POSITIONS: 47 data carriers (26+25-1DC-4pilots = 46... let me verify)
// [-26..-1] = 26 bins, [-21,-7] are pilots → 24 data
// [1..25]   = 25 bins, [7,21] are pilots   → 23 data
// Total: 47 data carriers

// ---------------------------------------------------------------------------
// Seeded PRNG (Mulberry32)
// ---------------------------------------------------------------------------

function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededGaussian(rand: () => number): number {
  let u = 0,
    v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---------------------------------------------------------------------------
// Text ↔ bits
// ---------------------------------------------------------------------------

/** ASCII text → flat bit array. Max 20 chars; each char → 8 bits, MSB first. */
export function textToBits(text: string): number[] {
  const clamped = text.slice(0, 20);
  const bits: number[] = [];
  for (let i = 0; i < clamped.length; i++) {
    const code = clamped.charCodeAt(i);
    for (let b = 7; b >= 0; b--) {
      bits.push((code >> b) & 1);
    }
  }
  return bits;
}

/** Flat bit array → ASCII string. */
export function bitsToText(bits: number[]): string {
  let result = "";
  for (let i = 0; i + 7 < bits.length; i += 8) {
    let code = 0;
    for (let b = 0; b < 8; b++) code = (code << 1) | (bits[i + b] ?? 0);
    if (code >= 32 && code < 128) result += String.fromCharCode(code);
    else result += "?";
  }
  return result;
}

// ---------------------------------------------------------------------------
// QPSK modulation
// ---------------------------------------------------------------------------

const INV_SQRT2 = 1 / Math.sqrt(2);

const QPSK_MAP: Record<string, Complex> = {
  "00": { re: INV_SQRT2, im: INV_SQRT2 },
  "01": { re: -INV_SQRT2, im: INV_SQRT2 },
  "10": { re: INV_SQRT2, im: -INV_SQRT2 },
  "11": { re: -INV_SQRT2, im: -INV_SQRT2 },
};

/** Bit pairs → Gray-coded QPSK symbols (normalized to unit amplitude). */
export function bitsToQpskSymbols(bits: number[]): Complex[] {
  const symbols: Complex[] = [];
  // Pad to even length
  const padded = bits.length % 2 === 0 ? bits : [...bits, 0];
  for (let i = 0; i < padded.length; i += 2) {
    const key = `${padded[i]}${padded[i + 1]}`;
    symbols.push(QPSK_MAP[key] ?? { re: INV_SQRT2, im: INV_SQRT2 });
  }
  return symbols;
}

/** Map QPSK symbols onto a 64-bin subcarrier array.
 *  Data carriers get symbols (cycling if more bins than symbols).
 *  Pilots get known values. DC and guards remain zero. */
export function qpskToSubcarriers(symbols: Complex[]): Complex[] {
  const bins: Complex[] = Array.from({ length: 64 }, () => ({ re: 0, im: 0 }));

  // Place data symbols (cycling through symbols if needed)
  DATA_POSITIONS.forEach((rel, i) => {
    const sym = symbols[i % Math.max(1, symbols.length)];
    bins[relToFftBin(rel)] = sym ?? { re: 0, im: 0 };
  });

  // Place pilot symbols (known: alternating +1/-1 for channel estimation)
  const pilotValues: Complex[] = [
    { re: 1, im: 0 },
    { re: 1, im: 0 },
    { re: 1, im: 0 },
    { re: -1, im: 0 },
  ];
  Array.from(PILOT_POSITIONS).sort((a, b) => a - b).forEach((rel, i) => {
    bins[relToFftBin(rel)] = pilotValues[i];
  });

  return bins;
}

// ---------------------------------------------------------------------------
// FFT / IFFT (64-point Cooley-Tukey, radix-2)
// ---------------------------------------------------------------------------

function fftCore(x: Complex[], inverse: boolean): Complex[] {
  const N = x.length; // must be power of 2
  const result = [...x];

  // Bit-reversal permutation
  let j = 0;
  for (let i = 1; i < N; i++) {
    let bit = N >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      [result[i], result[j]] = [result[j], result[i]];
    }
  }

  // Cooley-Tukey butterfly
  for (let len = 2; len <= N; len <<= 1) {
    const ang = (2 * Math.PI) / len * (inverse ? 1 : -1);
    const wRe = Math.cos(ang);
    const wIm = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let uRe = 1,
        uIm = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = result[i + k];
        const b = result[i + k + len / 2];
        const tRe = uRe * b.re - uIm * b.im;
        const tIm = uRe * b.im + uIm * b.re;
        result[i + k] = { re: a.re + tRe, im: a.im + tIm };
        result[i + k + len / 2] = { re: a.re - tRe, im: a.im - tIm };
        const newURe = uRe * wRe - uIm * wIm;
        uIm = uRe * wIm + uIm * wRe;
        uRe = newURe;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < N; i++) {
      result[i] = { re: result[i].re / N, im: result[i].im / N };
    }
  }

  return result;
}

/** 64-point forward FFT. */
export function fft64(x: Complex[]): Complex[] {
  return fftCore(x.slice(0, 64), false);
}

/** 64-point IFFT. */
export function ifft64(X: Complex[]): Complex[] {
  return fftCore(X.slice(0, 64), true);
}

// ---------------------------------------------------------------------------
// Cyclic prefix
// ---------------------------------------------------------------------------

/** Prepend the last cpLen samples to form the OFDM symbol with guard interval. */
export function addCyclicPrefix(signal: Complex[], cpLen = 16): Complex[] {
  const cp = signal.slice(signal.length - cpLen);
  return [...cp, ...signal];
}

// ---------------------------------------------------------------------------
// Channel: noise
// ---------------------------------------------------------------------------

/** Add seeded Gaussian noise to every sample. Same seed → same noise pattern. */
export function addNoise(
  signal: Complex[],
  noiseLevel: number,
  seed = 42
): Complex[] {
  if (noiseLevel <= 0) return signal;
  const rand = mulberry32(seed);
  // Noise is added time-domain; after 64-pt FFT noise power scales ×64.
  // Scale so noiseLevel=1.0 → ~30% BER, noiseLevel=0.15 (default) → ~0% BER.
  const std = noiseLevel * 0.16;
  return signal.map((s) => ({
    re: s.re + seededGaussian(rand) * std,
    im: s.im + seededGaussian(rand) * std,
  }));
}

// ---------------------------------------------------------------------------
// Channel equalization
// ---------------------------------------------------------------------------

/** Simple pilot-interpolation equalizer.
 *  Estimates H at 4 pilot positions, linearly interpolates, divides Y/H. */
export function equalize(
  received: Complex[],
  originalSubcarriers: Complex[]
): Complex[] {
  // Estimate channel at pilot bins
  const pilotBins = Array.from(PILOT_POSITIONS)
    .sort((a, b) => a - b)
    .map((rel) => relToFftBin(rel));

  // Channel estimate at each pilot: H = received/transmitted
  type PilotEst = { bin: number; hRe: number; hIm: number };
  const estimates: PilotEst[] = pilotBins.map((bin) => {
    const rx = received[bin];
    const tx = originalSubcarriers[bin]; // known pilot value
    const denom = tx.re * tx.re + tx.im * tx.im;
    if (denom < 1e-10) return { bin, hRe: 1, hIm: 0 };
    return {
      bin,
      hRe: (rx.re * tx.re + rx.im * tx.im) / denom,
      hIm: (rx.im * tx.re - rx.re * tx.im) / denom,
    };
  });

  const result = received.map((s, bin) => {
    // Find bounding pilots for this bin
    let lo = estimates[0];
    let hi = estimates[estimates.length - 1];
    for (let i = 0; i < estimates.length - 1; i++) {
      if (estimates[i].bin <= bin && bin <= estimates[i + 1].bin) {
        lo = estimates[i];
        hi = estimates[i + 1];
        break;
      }
    }

    // Linear interpolation
    const span = hi.bin - lo.bin || 1;
    const t = (bin - lo.bin) / span;
    const hRe = lo.hRe + (hi.hRe - lo.hRe) * t;
    const hIm = lo.hIm + (hi.hIm - lo.hIm) * t;
    const denom = hRe * hRe + hIm * hIm;
    if (denom < 1e-10) return s;

    // Divide by channel estimate
    return {
      re: (s.re * hRe + s.im * hIm) / denom,
      im: (s.im * hRe - s.re * hIm) / denom,
    };
  });

  return result;
}

// ---------------------------------------------------------------------------
// QPSK demodulation
// ---------------------------------------------------------------------------

/** Nearest-quadrant QPSK decision → bit pairs. */
export function decodeQpsk(symbols: Complex[]): number[] {
  const bits: number[] = [];
  for (const s of symbols) {
    if (s.re >= 0 && s.im >= 0) bits.push(0, 0);
    else if (s.re < 0 && s.im >= 0) bits.push(0, 1);
    else if (s.re >= 0 && s.im < 0) bits.push(1, 0);
    else bits.push(1, 1);
  }
  return bits;
}

// ---------------------------------------------------------------------------
// Convenience: full pipeline helpers
// ---------------------------------------------------------------------------

/** Run the full TX pipeline for the walkthrough.
 *  Returns intermediate results at each stage. */
export interface PipelineResult {
  bits: number[];
  qpskSymbols: Complex[];
  subcarriers: Complex[];      // 64-bin frequency domain
  timeDomain: Complex[];       // 64 samples, IFFT output
  withCP: Complex[];           // 80 samples (64 + 16 CP)
  noisy: Complex[];            // withCP + noise
  rxSpectrum: Complex[];       // FFT of noisy (64 bins)
  eqSpectrum: Complex[];       // after equalization
  decodedSymbols: Complex[];   // data symbols extracted from eqSpectrum
  decodedBits: number[];
  decodedText: string;
}

export function runPipeline(
  text: string,
  noiseLevel: number,
  eqEnabled: boolean,
  seed = 42
): PipelineResult {
  const bits = textToBits(text);
  const qpskSymbols = bitsToQpskSymbols(bits);
  const subcarriers = qpskToSubcarriers(qpskSymbols);
  const timeDomain = ifft64(subcarriers);
  const withCP = addCyclicPrefix(timeDomain, 16);
  const noisy = addNoise(withCP, noiseLevel, seed);

  // Remove CP (skip first 16 samples), then FFT
  const noCp = noisy.slice(16, 80);
  const rxSpectrum = fft64(noCp);

  const eqSpectrum = eqEnabled
    ? equalize(rxSpectrum, subcarriers)
    : rxSpectrum;

  // Extract data symbols from equalized spectrum
  const decodedSymbols = DATA_POSITIONS.slice(0, qpskSymbols.length).map(
    (rel) => eqSpectrum[relToFftBin(rel)]
  );
  const decodedBits = decodeQpsk(decodedSymbols);
  const decodedText = bitsToText(decodedBits);

  return {
    bits,
    qpskSymbols,
    subcarriers,
    timeDomain,
    withCP,
    noisy,
    rxSpectrum,
    eqSpectrum,
    decodedSymbols,
    decodedBits,
    decodedText,
  };
}

// Export carrier classification for canvas drawers
export { PILOT_POSITIONS, DATA_POSITIONS, relToFftBin, isGuardOrDC };
