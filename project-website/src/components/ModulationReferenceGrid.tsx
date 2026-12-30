"use client";

import React, { useEffect, useRef } from 'react';

interface ReferencePoint {
  i: number;
  q: number;
  label: string;
}

// ---------------------------------------------------------------------------
// Ideal normalized reference constellations (unit energy, radius ≈ 1)
// ---------------------------------------------------------------------------
const INV_SQRT2 = 1 / Math.sqrt(2);

const CONSTELLATIONS: { name: string; points: ReferencePoint[]; color: string }[] = [
  {
    name: 'BPSK',
    color: '#ef4444', // red-500
    points: [
      { i: -1, q: 0, label: '0' },
      { i:  1, q: 0, label: '1' },
    ],
  },
  {
    name: 'QPSK',
    color: '#3b82f6', // blue-500
    points: [
      { i: -INV_SQRT2, q:  INV_SQRT2, label: '01' },
      { i:  INV_SQRT2, q:  INV_SQRT2, label: '00' },
      { i: -INV_SQRT2, q: -INV_SQRT2, label: '11' },
      { i:  INV_SQRT2, q: -INV_SQRT2, label: '10' },
    ],
  },
  {
    name: '8-PSK',
    color: '#10b981', // emerald-500
    points: Array.from({ length: 8 }, (_, k) => ({
      i: Math.cos((k * Math.PI) / 4),
      q: Math.sin((k * Math.PI) / 4),
      label: k.toString(2).padStart(3, '0'),
    })),
  },
  {
    name: '16-QAM',
    color: '#f59e0b', // amber-500
    points: (() => {
      const levels = [-3, -1, 1, 3];
      const norm = 1 / Math.sqrt(10);
      const gray = ['00', '01', '11', '10'];
      const pts: ReferencePoint[] = [];
      for (let qi = 0; qi < 4; qi++) {
        for (let ii = 0; ii < 4; ii++) {
          pts.push({
            i: levels[ii] * norm,
            q: levels[qi] * norm,
            label: gray[ii] + gray[qi],
          });
        }
      }
      return pts;
    })(),
  },
];

const CELL_SIZE = 180;

function drawCell(canvas: HTMLCanvasElement, constellation: typeof CONSTELLATIONS[number]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = CELL_SIZE;
  const margin = 28;
  const plotSize = size - margin * 2;

  // Clear
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0f172a'; // slate-900
  ctx.fillRect(0, 0, size, size);

  // Determine extent
  let maxExtent = 0;
  for (const p of constellation.points) {
    maxExtent = Math.max(maxExtent, Math.abs(p.i), Math.abs(p.q));
  }
  maxExtent = maxExtent > 0 ? maxExtent * 1.4 : 1.4;
  const scale = (plotSize / 2) / maxExtent;
  const cx = size / 2;
  const cy = size / 2;

  function toCanvas(dataI: number, dataQ: number) {
    return { x: cx + dataI * scale, y: cy - dataQ * scale };
  }

  // Grid
  ctx.strokeStyle = '#1e293b'; // slate-800
  ctx.lineWidth = 0.5;
  const gridStep = plotSize / 6;
  for (let g = 1; g < 6; g++) {
    const offset = margin + g * gridStep;
    ctx.beginPath();
    ctx.moveTo(offset, margin);
    ctx.lineTo(offset, size - margin);
    ctx.moveTo(margin, offset);
    ctx.lineTo(size - margin, offset);
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = '#334155'; // slate-700
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, margin);
  ctx.lineTo(cx, size - margin);
  ctx.moveTo(margin, cy);
  ctx.lineTo(size - margin, cy);
  ctx.stroke();

  // Axis labels
  ctx.fillStyle = '#64748b'; // slate-500
  ctx.font = '10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('I', size - margin + 12, cy + 4);
  ctx.fillText('Q', cx, margin - 10);

  // Unit circle (faint) for PSK modulations
  if (constellation.name !== '16-QAM') {
    const radius = 1.0 * scale;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Reference points
  ctx.fillStyle = constellation.color;
  ctx.strokeStyle = constellation.color;
  ctx.lineWidth = 1.5;

  constellation.points.forEach(p => {
    const { x, y } = toCanvas(p.i, p.q);

    // Filled dot
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, 2 * Math.PI);
    ctx.fill();

    // Crosshair
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + 6, y);
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x, y + 6);
    ctx.stroke();

    // Label
    ctx.save();
    ctx.font = '9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 3;
    ctx.fillStyle = '#e2e8f0'; // slate-200
    ctx.fillText(p.label, x, y - 8);
    ctx.restore();
    ctx.fillStyle = constellation.color;
  });

  // Title
  ctx.fillStyle = '#f1f5f9'; // slate-100
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(constellation.name, cx, 6);

  // Point count
  ctx.fillStyle = '#64748b';
  ctx.font = '9px monospace';
  ctx.fillText(`${constellation.points.length} symbols`, cx, size - 14);
}

export default function ModulationReferenceGrid() {
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([null, null, null, null]);

  useEffect(() => {
    CONSTELLATIONS.forEach((constellation, idx) => {
      const canvas = canvasRefs.current[idx];
      if (canvas) drawCell(canvas, constellation);
    });
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="grid grid-cols-2 gap-3 justify-items-center">
        {CONSTELLATIONS.map((c, idx) => (
          <canvas
            key={c.name}
            ref={(el) => { canvasRefs.current[idx] = el; }}
            width={CELL_SIZE}
            height={CELL_SIZE}
            className="rounded-lg border border-slate-700"
            role="img"
            aria-label={`Ideal ${c.name} constellation with ${c.points.length} reference points`}
          />
        ))}
      </div>
      <p className="text-center text-xs text-slate-500 dark:text-slate-600 mt-3">
        Ideal reference constellations &mdash; normalized to unit average energy
      </p>
    </div>
  );
}
