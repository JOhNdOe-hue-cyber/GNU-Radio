/**
 * drawBitGrid.ts — Draw a bit grid organized by character.
 * Each column = 1 character (8 bits). Groups of 2 bits highlighted for QPSK pairing.
 */

export interface BitGridOptions {
  bits: number[];
  text: string;
  isDark: boolean;
  highlightPair?: number; // index of QPSK pair (0-based) to highlight
}

export function drawBitGrid(
  canvas: HTMLCanvasElement,
  opts: BitGridOptions
): void {
  const { bits, text, isDark } = opts;
  const dpr = window.devicePixelRatio || 1;

  // Layout constants
  const COL_W = 64;    // px per character column
  const BIT_H = 20;    // px per bit row
  const LABEL_H = 22;  // px for character label above
  const PAD = 8;

  const numChars = Math.min(text.length, 20);
  const totalW = Math.max(COL_W * numChars + PAD * 2, 200);
  const totalH = LABEL_H + BIT_H * 8 + PAD * 2;

  // Apply HiDPI
  canvas.width = totalW * dpr;
  canvas.height = totalH * dpr;
  canvas.style.width = `${totalW}px`;
  canvas.style.height = `${totalH}px`;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  // Background
  ctx.fillStyle = isDark ? "#0f172a" : "#f8fafc";
  ctx.fillRect(0, 0, totalW, totalH);

  // Colors
  const fg = isDark ? "#e2e8f0" : "#1e293b";
  const gridLine = isDark ? "#1e293b" : "#e2e8f0";
  const bitOneColor = isDark ? "#3b82f6" : "#2563eb";
  const bitZeroColor = isDark ? "#475569" : "#94a3b8";
  const highlightBg = isDark ? "rgba(251,191,36,0.15)" : "rgba(251,191,36,0.20)";
  const labelBg = isDark ? "#1e293b" : "#e2e8f0";

  for (let c = 0; c < numChars; c++) {
    const x = PAD + c * COL_W;
    const charBits = bits.slice(c * 8, c * 8 + 8);

    // Character label background
    ctx.fillStyle = labelBg;
    ctx.fillRect(x + 1, PAD, COL_W - 2, LABEL_H - 2);

    // Character label text
    ctx.fillStyle = fg;
    ctx.font = `bold 11px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(`'${text[c]}'`, x + COL_W / 2, PAD + LABEL_H - 6);

    // Draw 8 bits
    for (let b = 0; b < 8; b++) {
      const y = PAD + LABEL_H + b * BIT_H;
      const bitVal = charBits[b] ?? 0;

      // Highlight QPSK pair groups (pairs of 2 bits)
      const pairIndex = Math.floor(b / 2);
      if (b % 2 === 0) {
        ctx.fillStyle = highlightBg;
        ctx.fillRect(x + 1, y, COL_W - 2, BIT_H * 2);
      }

      // Bit cell border
      ctx.strokeStyle = gridLine;
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x, y, COL_W, BIT_H);

      // Bit value
      ctx.fillStyle = bitVal ? bitOneColor : bitZeroColor;
      ctx.font = `bold ${BIT_H * 0.65}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(`${bitVal}`, x + COL_W / 2, y + BIT_H * 0.72);

      // Pair label on first bit of each pair
      if (b % 2 === 0) {
        ctx.fillStyle = isDark ? "#fbbf24" : "#d97706";
        ctx.font = `8px monospace`;
        ctx.textAlign = "left";
        ctx.fillText(`Q${pairIndex}`, x + 2, y + 8);
      }
    }
  }

  // Column dividers
  ctx.strokeStyle = isDark ? "#334155" : "#cbd5e1";
  ctx.lineWidth = 1;
  for (let c = 0; c <= numChars; c++) {
    const x = PAD + c * COL_W;
    ctx.beginPath();
    ctx.moveTo(x, PAD);
    ctx.lineTo(x, PAD + LABEL_H + BIT_H * 8);
    ctx.stroke();
  }
}
