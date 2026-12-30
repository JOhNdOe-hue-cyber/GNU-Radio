/**
 * drawSpectrum.ts — 64-bar OFDM frequency spectrum.
 * Bars colored by subcarrier type: data=blue, pilot=yellow, DC=red, guard=gray.
 */

import type { Complex } from "./ofdmMath";
import { PILOT_POSITIONS, isGuardOrDC } from "./ofdmMath";

export interface SpectrumOptions {
  /** 64-element complex array (FFT bins, DC-centered or standard FFT order) */
  bins: Complex[];
  isDark: boolean;
  /** If true, treat input as FFT order (DC at 0); otherwise assume DC-centered */
  fftOrder?: boolean;
  label?: string;
}

/** Map FFT bin (0..63) to relative subcarrier index (-32..31) */
function binToRel(bin: number): number {
  return bin < 32 ? bin : bin - 64;
}

function getBarColor(rel: number, isDark: boolean): string {
  if (rel === 0) return "#ef4444";                                  // DC: red
  if (isGuardOrDC(rel)) return isDark ? "#1e293b" : "#e2e8f0";     // guard: very dark/light
  if (PILOT_POSITIONS.has(rel)) return "#eab308";                  // pilot: yellow
  return isDark ? "#3b82f6" : "#2563eb";                           // data: blue
}

export function drawSpectrum(
  canvas: HTMLCanvasElement,
  opts: SpectrumOptions
): void {
  const { bins, isDark, label } = opts;
  const dpr = window.devicePixelRatio || 1;

  const W = canvas.clientWidth || 400;
  const H = canvas.clientHeight || 120;
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const PAD_TOP = label ? 18 : 4;
  const PAD_BOTTOM = 20;
  const PAD_SIDE = 4;
  const plotH = H - PAD_TOP - PAD_BOTTOM;
  const barW = (W - PAD_SIDE * 2) / 64;

  // Background
  ctx.fillStyle = isDark ? "#0f172a" : "#f8fafc";
  ctx.fillRect(0, 0, W, H);

  // Compute magnitudes
  const mags = bins.map((b) => Math.sqrt(b.re * b.re + b.im * b.im));
  const maxMag = Math.max(...mags, 0.01);

  // Draw bars (bins are in FFT order: DC at 0, negative freqs at 32+)
  // Rearrange visually: show negative freqs on left, DC in center, positive on right
  for (let i = 0; i < 64; i++) {
    // Visual position: negative freqs first (bins 32-63 → positions 0-31), then positive (bins 0-31 → positions 32-63)
    const visualPos = i < 32 ? i + 32 : i - 32;
    const rel = binToRel(i);

    const h = Math.max(2, (mags[i] / maxMag) * plotH);
    const x = PAD_SIDE + visualPos * barW;
    const y = PAD_TOP + (plotH - h);

    ctx.fillStyle = getBarColor(rel, isDark);
    ctx.fillRect(x, y, Math.max(1, barW - 0.5), h);
  }

  // Baseline
  ctx.strokeStyle = isDark ? "#334155" : "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_SIDE, PAD_TOP + plotH);
  ctx.lineTo(W - PAD_SIDE, PAD_TOP + plotH);
  ctx.stroke();

  // DC marker line
  const dcX = PAD_SIDE + 32 * barW;
  ctx.strokeStyle = isDark ? "#dc262660" : "#dc262640";
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(dcX, PAD_TOP);
  ctx.lineTo(dcX, PAD_TOP + plotH);
  ctx.stroke();
  ctx.setLineDash([]);

  // Axis labels
  ctx.fillStyle = isDark ? "#475569" : "#94a3b8";
  ctx.font = "9px monospace";
  ctx.textAlign = "center";
  ctx.fillText("-32", PAD_SIDE + 2, H - 4);
  ctx.fillText("DC", PAD_SIDE + 32 * barW, H - 4);
  ctx.fillText("+31", W - PAD_SIDE, H - 4);
  ctx.fillText("Subcarrier", W / 2, H - 4);

  // Section label
  if (label) {
    ctx.fillStyle = isDark ? "#64748b" : "#94a3b8";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, PAD_SIDE + 4, 13);
  }

  // Legend dots (compact, bottom right)
  const legendItems = [
    { color: isDark ? "#3b82f6" : "#2563eb", label: "data" },
    { color: "#eab308", label: "pilot" },
    { color: "#ef4444", label: "DC" },
    { color: isDark ? "#334155" : "#cbd5e1", label: "guard" },
  ];
  let lx = W - 4;
  ctx.font = "8px monospace";
  for (let i = legendItems.length - 1; i >= 0; i--) {
    const item = legendItems[i];
    const textW = ctx.measureText(item.label).width;
    lx -= textW + 4;
    ctx.fillStyle = isDark ? "#64748b" : "#94a3b8";
    ctx.textAlign = "left";
    ctx.fillText(item.label, lx + 8, H - 4);
    ctx.fillStyle = item.color;
    ctx.fillRect(lx + 2, H - 11, 5, 5);
    lx -= 12;
  }
}
