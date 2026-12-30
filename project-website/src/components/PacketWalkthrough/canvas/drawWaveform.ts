/**
 * drawWaveform.ts — Time-domain OFDM waveform.
 * Plots real part of complex signal. Can overlay two waveforms (clean/noisy).
 * Highlights the cyclic prefix region.
 */

import type { Complex } from "./ofdmMath";

export interface WaveformOptions {
  /** Primary signal (shown as solid line) */
  signal: Complex[];
  /** Optional secondary signal overlay (shown as faded line) */
  overlay?: Complex[];
  isDark: boolean;
  cpLen?: number;        // samples in cyclic prefix (default 16)
  label?: string;
  /** Color theme for primary signal */
  primaryColor?: string;
  /** Color theme for overlay signal */
  overlayColor?: string;
  showCP?: boolean;
}

export function drawWaveform(
  canvas: HTMLCanvasElement,
  opts: WaveformOptions
): void {
  const {
    signal,
    overlay,
    isDark,
    cpLen = 16,
    label,
    primaryColor,
    overlayColor,
    showCP = true,
  } = opts;

  const dpr = window.devicePixelRatio || 1;

  const W = canvas.clientWidth || 400;
  const H = canvas.clientHeight || 100;
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const PAD_TOP = label ? 20 : 6;
  const PAD_BOTTOM = 18;
  const PAD_SIDE = 4;
  const plotW = W - PAD_SIDE * 2;
  const plotH = H - PAD_TOP - PAD_BOTTOM;
  const midY = PAD_TOP + plotH / 2;

  // Background
  ctx.fillStyle = isDark ? "#0f172a" : "#f8fafc";
  ctx.fillRect(0, 0, W, H);

  const N = signal.length;
  if (N === 0) return;

  // Find amplitude range for scaling
  const allSignals = overlay ? [...signal, ...overlay] : signal;
  const maxAmp = Math.max(
    ...allSignals.map((s) => Math.abs(s.re)),
    0.01
  );
  const yScale = (plotH / 2) / (maxAmp * 1.15);

  const toX = (i: number) => PAD_SIDE + (i / (N - 1)) * plotW;
  const toY = (v: number) => midY - v * yScale;

  // Cyclic prefix highlight
  if (showCP && cpLen > 0) {
    const cpEndX = toX(cpLen - 1);
    ctx.fillStyle = isDark
      ? "rgba(251,191,36,0.08)"
      : "rgba(251,191,36,0.12)";
    ctx.fillRect(PAD_SIDE, PAD_TOP, cpEndX - PAD_SIDE, plotH);

    // CP label
    ctx.fillStyle = isDark ? "#92400e" : "#b45309";
    ctx.font = "8px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CP", PAD_SIDE + (cpEndX - PAD_SIDE) / 2, PAD_TOP + 8);

    // CP border
    ctx.strokeStyle = isDark ? "#fbbf2440" : "#fbbf2460";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(cpEndX, PAD_TOP);
    ctx.lineTo(cpEndX, PAD_TOP + plotH);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Zero axis
  ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_SIDE, midY);
  ctx.lineTo(W - PAD_SIDE, midY);
  ctx.stroke();

  // Helper: draw a signal as a line
  const drawLine = (
    data: Complex[],
    color: string,
    lineWidth: number,
    alpha: number
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const x = toX(i);
      const y = toY(data[i].re);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  // Overlay signal (behind primary)
  if (overlay) {
    const col = overlayColor ?? (isDark ? "#f97316" : "#ea580c");
    drawLine(overlay, col, 1.5, 0.6);
  }

  // Primary signal
  const primCol = primaryColor ?? (isDark ? "#3b82f6" : "#2563eb");
  drawLine(signal, primCol, 2, 0.9);

  // X-axis labels
  ctx.fillStyle = isDark ? "#475569" : "#94a3b8";
  ctx.font = "9px monospace";
  ctx.textAlign = "left";
  ctx.fillText("0", PAD_SIDE, H - 4);
  ctx.textAlign = "center";
  ctx.fillText(`${N} samples`, W / 2, H - 4);
  ctx.textAlign = "right";
  ctx.fillText(`${N - 1}`, W - PAD_SIDE, H - 4);

  // Section label
  if (label) {
    ctx.fillStyle = isDark ? "#64748b" : "#94a3b8";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, PAD_SIDE + 4, 13);
  }
}
