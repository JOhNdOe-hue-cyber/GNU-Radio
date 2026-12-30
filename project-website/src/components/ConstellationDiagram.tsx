"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from 'next-themes';

interface Point {
  x: number;
  y: number;
}

interface IdealPoint extends Point {
  label: string;
}

// ---------------------------------------------------------------------------
// Ideal symbol positions
// ---------------------------------------------------------------------------
const BPSK_IDEAL: IdealPoint[] = [
  { x: -1, y: 0, label: '0' },
  { x:  1, y: 0, label: '1' },
];
const QPSK_IDEAL: IdealPoint[] = [
  { x: -0.7071, y: -0.7071, label: '11' },
  { x: -0.7071, y:  0.7071, label: '01' },
  { x:  0.7071, y: -0.7071, label: '10' },
  { x:  0.7071, y:  0.7071, label: '00' },
];

// ---------------------------------------------------------------------------
// Box-Muller Gaussian RNG
// ---------------------------------------------------------------------------
function randn(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ---------------------------------------------------------------------------
// EVM calculation
// ---------------------------------------------------------------------------
function calcEvm(points: Point[], ideals: IdealPoint[]): number {
  if (!points.length) return 0;
  let errorSum = 0, refSum = 0;
  for (const p of points) {
    let minDist = Infinity, nearestX = 0, nearestY = 0;
    for (const ideal of ideals) {
      const d = Math.hypot(p.x - ideal.x, p.y - ideal.y);
      if (d < minDist) { minDist = d; nearestX = ideal.x; nearestY = ideal.y; }
    }
    errorSum += (p.x - nearestX) ** 2 + (p.y - nearestY) ** 2;
    refSum   += nearestX ** 2 + nearestY ** 2;
  }
  return refSum > 0 ? Math.sqrt(errorSum / refSum) * 100 : 0;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ConstellationDiagram() {
  const [snr, setSnr] = useState(20);
  const [modulation, setModulation] = useState<'BPSK' | 'QPSK'>('QPSK');
  const [points, setPoints] = useState<Point[]>([]);
  const [evm, setEvm] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  const ideals = modulation === 'BPSK' ? BPSK_IDEAL : QPSK_IDEAL;

  // Generate noisy received points
  useEffect(() => {
    const generate = () => {
      const numPoints = 300;
      const noisePower  = 1 / Math.pow(10, snr / 10);
      const noiseStd    = Math.sqrt(noisePower / 2);
      const newPoints: Point[] = [];

      for (let i = 0; i < numPoints; i++) {
        const target = ideals[Math.floor(Math.random() * ideals.length)];
        newPoints.push({
          x: target.x + randn() * noiseStd,
          y: target.y + randn() * noiseStd,
        });
      }

      setPoints(newPoints);
      setEvm(calcEvm(newPoints, ideals));
    };

    const interval = setInterval(generate, 120);
    return () => clearInterval(interval);
  }, [snr, modulation, ideals]);

  // Draw on canvas
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const scale = W / 3.2;
    const cx = W / 2;
    const cy = H / 2;

    // Background
    ctx.fillStyle = isDark ? '#0f172a' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Axes
    const gridCol = isDark ? '#334155' : '#cbd5e1';
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 0); ctx.lineTo(cx, H);
    ctx.moveTo(0, cy); ctx.lineTo(W, cy);
    ctx.stroke();

    // Decision boundary (dashed)
    if (modulation === 'QPSK') {
      ctx.strokeStyle = isDark ? '#475569' : '#94a3b8';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, 0); ctx.lineTo(cx, H);
      ctx.moveTo(0, cy); ctx.lineTo(W, cy);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Received points
    const pointColor = isDark ? '#60a5fa' : '#2563eb';
    ctx.fillStyle = pointColor;
    ctx.globalAlpha = 0.65;
    for (const p of points) {
      const px = cx + p.x * scale;
      const py = cy - p.y * scale;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ideal reference markers (red crosshairs)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    const arm = 8;
    for (const ideal of ideals) {
      const ix = cx + ideal.x * scale;
      const iy = cy - ideal.y * scale;
      ctx.beginPath();
      ctx.moveTo(ix - arm, iy); ctx.lineTo(ix + arm, iy);
      ctx.moveTo(ix, iy - arm); ctx.lineTo(ix, iy + arm);
      ctx.stroke();
    }
  }, [points, isDark, ideals, modulation]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          Constellation Diagram
        </h3>
        <div className="flex gap-2">
          {(['BPSK', 'QPSK'] as const).map((mod) => (
            <button
              key={mod}
              onClick={() => setModulation(mod)}
              className={`px-3 py-1 rounded text-sm font-bold transition-colors ${
                modulation === mod
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Canvas */}
        <div className="flex-shrink-0 flex flex-col items-center gap-2">
          <div
            className="rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700"
            style={{ background: isDark ? '#0f172a' : '#f8fafc' }}
          >
            <canvas ref={canvasRef} width={400} height={400} className="block" />
          </div>

          {/* EVM badge */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 dark:text-slate-400">EVM:</span>
            <span
              className={`font-bold tabular-nums ${
                evm < 5
                  ? 'text-green-600 dark:text-green-400'
                  : evm < 15
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {evm.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">
              {evm < 5 ? '(Excellent)' : evm < 15 ? '(Good)' : '(Degraded)'}
            </span>
          </div>
        </div>

        {/* Controls and legend */}
        <div className="flex-1 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              SNR: {snr} dB
            </label>
            <input
              type="range"
              min={0}
              max={40}
              value={snr}
              onChange={(e) => setSnr(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-blue-600"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>Noisy (0 dB)</span>
              <span>Clean (40 dB)</span>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-0.5 bg-red-500" style={{ height: 2 }} />
              <span className="text-slate-600 dark:text-slate-400">
                Red crosshairs — ideal symbol positions
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400 opacity-65"
              />
              <span className="text-slate-600 dark:text-slate-400">
                Blue points — received symbols (AWGN noise)
              </span>
            </div>
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
            <p className="font-medium">Interpretation</p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>Tighter clusters → lower EVM → fewer bit errors.</li>
              <li>Points crossing decision axes cause bit errors.</li>
              <li>EVM &lt; 5% is typically required for reliable QPSK decoding.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
