"use client";

import { useEffect, useRef, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Brush,
} from 'recharts';
import { useRunBrowser } from './RunBrowserContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SpectrumPoint {
  freq: number;   // MHz
  power: number;  // dBFS
}

// ---------------------------------------------------------------------------
// Waterfall color-map helpers
// ---------------------------------------------------------------------------

/**
 * Piecewise-linear color map from dBFS value to an [R, G, B] triple.
 *
 * Stops (dBFS → color):
 *   -60 → #00008B  (dark blue)
 *   -40 → #0000FF  (blue)
 *   -20 → #00FFFF  (cyan)
 *   -10 → #00FF00  (green)
 *    -5 → #FFFF00  (yellow)
 *     0 → #FF0000  (red)
 */
const COLOR_STOPS: Array<{ db: number; r: number; g: number; b: number }> = [
  { db: -60, r: 0x00, g: 0x00, b: 0x8b },
  { db: -40, r: 0x00, g: 0x00, b: 0xff },
  { db: -20, r: 0x00, g: 0xff, b: 0xff },
  { db: -10, r: 0x00, g: 0xff, b: 0x00 },
  { db:  -5, r: 0xff, g: 0xff, b: 0x00 },
  { db:   0, r: 0xff, g: 0x00, b: 0x00 },
];

function dbToRGB(db: number): [number, number, number] {
  const clamped = Math.max(-60, Math.min(0, db));

  // Find the two surrounding stops
  let lo = COLOR_STOPS[0];
  let hi = COLOR_STOPS[COLOR_STOPS.length - 1];

  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    if (clamped >= COLOR_STOPS[i].db && clamped <= COLOR_STOPS[i + 1].db) {
      lo = COLOR_STOPS[i];
      hi = COLOR_STOPS[i + 1];
      break;
    }
  }

  const t = hi.db === lo.db ? 0 : (clamped - lo.db) / (hi.db - lo.db);
  return [
    Math.round(lo.r + t * (hi.r - lo.r)),
    Math.round(lo.g + t * (hi.g - lo.g)),
    Math.round(lo.b + t * (hi.b - lo.b)),
  ];
}

/**
 * Seeded pseudo-random number generator based on a simple sin hash.
 * Returns a value in [-1, 1].
 */
function seededRandom(seed: number): number {
  return (Math.sin(seed) * 43758.5453) % 1;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const WATERFALL_ROWS = 30;
const RECHARTS_HEIGHT = 220;
const WATERFALL_HEIGHT = 180;

export default function HardwareSpectrumExplorer() {
  const { runData, loadingRun } = useRunBrowser();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ------------------------------------------------------------------
  // Transform raw arrays → Recharts-compatible objects
  // ------------------------------------------------------------------
  const chartData = useMemo<SpectrumPoint[]>(() => {
    const spectrum = runData?.spectrum;
    if (!spectrum) return [];

    const { frequencies_mhz, power_dbfs } = spectrum;
    const len = Math.min(frequencies_mhz.length, power_dbfs.length);
    const result: SpectrumPoint[] = new Array(len);
    for (let i = 0; i < len; i++) {
      result[i] = { freq: frequencies_mhz[i], power: power_dbfs[i] };
    }
    return result;
  }, [runData?.spectrum]);

  // ------------------------------------------------------------------
  // Canvas waterfall — redraws whenever spectrum data changes
  // ------------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || chartData.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const binCount = chartData.length;
    const canvasWidth = canvas.offsetWidth || canvas.width;
    const canvasHeight = WATERFALL_HEIGHT;

    // Set internal resolution to match layout width
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const rowHeight = canvasHeight / WATERFALL_ROWS;
    const imageData = ctx.createImageData(canvasWidth, canvasHeight);
    const pixels = imageData.data; // Uint8ClampedArray, RGBA

    for (let row = 0; row < WATERFALL_ROWS; row++) {
      // Row 0 is real data; rows 1-29 add scaled Gaussian-like noise.
      const noiseAmplitude = row * 0.15;

      for (let col = 0; col < canvasWidth; col++) {
        // Map pixel column → spectrum bin index (nearest-neighbor)
        const binIndex = Math.min(
          binCount - 1,
          Math.floor((col / canvasWidth) * binCount)
        );

        let db = chartData[binIndex].power;

        if (row > 0) {
          // Reproducible per-pixel noise using seeded PRNG
          const seed = row * 1000 + col;
          const noise = seededRandom(seed) * noiseAmplitude;
          db = db + noise;
        }

        const [r, g, b] = dbToRGB(db);

        // Fill every pixel row within this waterfall row
        const yStart = Math.floor(row * rowHeight);
        const yEnd = Math.floor((row + 1) * rowHeight);

        for (let y = yStart; y < yEnd; y++) {
          const pixelIndex = (y * canvasWidth + col) * 4;
          pixels[pixelIndex]     = r;
          pixels[pixelIndex + 1] = g;
          pixels[pixelIndex + 2] = b;
          pixels[pixelIndex + 3] = 255; // fully opaque
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [chartData]);

  // ------------------------------------------------------------------
  // Loading skeleton
  // ------------------------------------------------------------------
  if (loadingRun) {
    return (
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="animate-pulse h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="animate-pulse h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
        <div className="animate-pulse bg-slate-200 dark:bg-slate-800 rounded-lg" style={{ height: RECHARTS_HEIGHT }} />
        <div className="animate-pulse bg-slate-200 dark:bg-slate-800 rounded-lg" style={{ height: WATERFALL_HEIGHT }} />
      </div>
    );
  }

  // ------------------------------------------------------------------
  // No spectrum data
  // ------------------------------------------------------------------
  if (!runData?.spectrum || chartData.length === 0) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800">
        <p className="text-yellow-600 dark:text-yellow-400 text-sm">
          Spectrum data not available for this run. Select a run with full data.
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      {/* Card header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
          RF Spectrum Analysis
        </h3>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {chartData.length} frequency bins
        </span>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Panel 1: Recharts LineChart                                       */}
      {/* ---------------------------------------------------------------- */}
      <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height={RECHARTS_HEIGHT}>
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 16, left: 8, bottom: 28 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />

          <XAxis
            dataKey="freq"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v: number) => v.toFixed(1)}
            label={{
              value: 'Frequency (MHz)',
              position: 'insideBottom',
              offset: -16,
              style: { fill: '#94a3b8', fontSize: 11 },
            }}
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            stroke="#475569"
          />

          <YAxis
            domain={[-60, 5]}
            label={{
              value: 'Power (dBFS)',
              angle: -90,
              position: 'insideLeft',
              offset: 8,
              style: { fill: '#94a3b8', fontSize: 11 },
            }}
            tick={{ fill: '#94a3b8', fontSize: 10 }}
            stroke="#475569"
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '0.5rem',
              color: '#f1f5f9',
              fontSize: 12,
            }}
            labelFormatter={(value) =>
              `${Number(value).toFixed(2)} MHz`
            }
            formatter={(value) => [
              `${Number(value).toFixed(1)} dBFS`,
              'Power',
            ]}
          />

          {/* 0 dBFS clip reference */}
          <ReferenceLine
            y={0}
            stroke="#ef4444"
            strokeDasharray="4 3"
            label={{
              value: '0 dBFS',
              position: 'insideTopRight',
              style: { fill: '#ef4444', fontSize: 10 },
            }}
          />

          {/* Zoom brush */}
          <Brush
            dataKey="freq"
            height={20}
            stroke="#475569"
            fill="#0f172a"
            travellerWidth={6}
            tickFormatter={(v: number) => `${Number(v).toFixed(1)}`}
          />

          <Line
            type="monotone"
            dataKey="power"
            stroke="#60a5fa"
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* ---------------------------------------------------------------- */}
      {/* Panel 2: Canvas waterfall                                         */}
      {/* ---------------------------------------------------------------- */}
      <div>
        <canvas
          ref={canvasRef}
          width={800}
          height={WATERFALL_HEIGHT}
          className="w-full rounded-lg border border-slate-700"
          style={{ display: 'block', imageRendering: 'pixelated' }}
        />
        <p className="mt-2 text-center text-xs italic text-slate-400 dark:text-slate-500">
          Snapshot with simulated time variation for visualization
        </p>
      </div>
    </div>
  );
}
