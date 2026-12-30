/**
 * drawConstellation.ts — QPSK constellation diagram.
 * Shows ideal points, received symbols (colored by correctness), decision boundaries.
 */

import type { Complex } from "./ofdmMath";

export interface ConstellationOptions {
  symbols: Complex[];       // received symbols (possibly noisy)
  isDark: boolean;
  showDecisionBoundaries?: boolean;
  showLabels?: boolean;
}

// Ideal QPSK points (normalized)
const INV_SQRT2 = 1 / Math.sqrt(2);
const IDEAL_POINTS = [
  { re: INV_SQRT2, im: INV_SQRT2, label: "00" },
  { re: -INV_SQRT2, im: INV_SQRT2, label: "01" },
  { re: INV_SQRT2, im: -INV_SQRT2, label: "10" },
  { re: -INV_SQRT2, im: -INV_SQRT2, label: "11" },
];

function nearestIdeal(s: Complex): typeof IDEAL_POINTS[number] {
  let best = IDEAL_POINTS[0];
  let bestDist = Infinity;
  for (const ip of IDEAL_POINTS) {
    const d = Math.hypot(s.re - ip.re, s.im - ip.im);
    if (d < bestDist) { bestDist = d; best = ip; }
  }
  return best;
}

export function drawConstellation(
  canvas: HTMLCanvasElement,
  opts: ConstellationOptions
): void {
  const { symbols, isDark, showDecisionBoundaries = false, showLabels = true } = opts;
  const dpr = window.devicePixelRatio || 1;

  const W = canvas.clientWidth || 240;
  const H = canvas.clientHeight || 240;
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  // Coordinate mapping: data range ±1.2, centered
  const scale = Math.min(W, H) / 2.8;
  const cx = W / 2;
  const cy = H / 2;

  const toCanvas = (re: number, im: number) => ({
    x: cx + re * scale,
    y: cy - im * scale,
  });

  // Background
  ctx.fillStyle = isDark ? "#0f172a" : "#f8fafc";
  ctx.fillRect(0, 0, W, H);

  // Decision boundaries (dashed)
  if (showDecisionBoundaries) {
    ctx.strokeStyle = isDark ? "#475569" : "#94a3b8";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 0); ctx.lineTo(cx, H); // vertical
    ctx.moveTo(0, cy); ctx.lineTo(W, cy); // horizontal
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Axes
  const axisColor = isDark ? "#334155" : "#cbd5e1";
  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, 4); ctx.lineTo(cx, H - 4);
  ctx.moveTo(4, cy); ctx.lineTo(W - 4, cy);
  ctx.stroke();

  // Axis labels
  ctx.fillStyle = isDark ? "#64748b" : "#94a3b8";
  ctx.font = "10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("I", W - 8, cy - 4);
  ctx.textAlign = "left";
  ctx.fillText("Q", cx + 4, 14);

  // Received symbols
  for (const s of symbols) {
    const p = toCanvas(s.re, s.im);
    const ideal = nearestIdeal(s);
    // Determine if decision is correct: find the quadrant
    const decidedRe = s.re >= 0 ? INV_SQRT2 : -INV_SQRT2;
    const decidedIm = s.im >= 0 ? INV_SQRT2 : -INV_SQRT2;
    const correct =
      Math.abs(decidedRe - ideal.re) < 0.01 &&
      Math.abs(decidedIm - ideal.im) < 0.01;

    ctx.fillStyle = correct
      ? isDark ? "rgba(59,130,246,0.7)" : "rgba(37,99,235,0.6)"
      : "rgba(239,68,68,0.75)";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Ideal reference crosshairs
  ctx.strokeStyle = isDark ? "#f59e0b" : "#d97706";
  ctx.lineWidth = 1.5;
  const arm = 6;
  for (const ip of IDEAL_POINTS) {
    const p = toCanvas(ip.re, ip.im);
    ctx.beginPath();
    ctx.moveTo(p.x - arm, p.y); ctx.lineTo(p.x + arm, p.y);
    ctx.moveTo(p.x, p.y - arm); ctx.lineTo(p.x, p.y + arm);
    ctx.stroke();
  }

  // Bit labels next to ideal points
  if (showLabels) {
    ctx.font = "bold 10px monospace";
    ctx.fillStyle = isDark ? "#fbbf24" : "#d97706";
    for (const ip of IDEAL_POINTS) {
      const p = toCanvas(ip.re, ip.im);
      const offsetX = ip.re > 0 ? 8 : -8;
      const offsetY = ip.im > 0 ? -8 : 14;
      ctx.textAlign = ip.re > 0 ? "left" : "right";
      ctx.fillText(ip.label, p.x + offsetX, p.y + offsetY);
    }
  }
}
