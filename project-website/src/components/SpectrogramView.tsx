"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from 'next-themes';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// OFDM parameters
const PILOT_CARRIERS = new Set([-21, -7, 7, 21]);
const DC_CARRIER = 0;

type CarrierType = 'guard' | 'dc' | 'pilot' | 'data';

interface SpectrumPoint {
  subcarrier: number;
  power: number;
  type: CarrierType;
}

function classifyCarrier(index: number): CarrierType {
  if (index < -26 || index > 25) return 'guard';
  if (index === DC_CARRIER) return 'dc';
  if (PILOT_CARRIERS.has(index)) return 'pilot';
  return 'data';
}

/**
 * Deterministic pseudo-noise based on subcarrier index and SNR setting.
 * Uses Math.sin so the spectrum is stable (no re-randomisation on re-render)
 * while still looking plausibly noisy across subcarriers.
 */
function deterministicNoise(index: number, snrDb: number): number {
  // At SNR=20 dB → std ≈ 0.5 dB; at SNR=0 dB → std ≈ 3 dB
  const noiseStd = 0.5 + (3 - 0.5) * (1 - snrDb / 30);
  return Math.sin(index * 7.3 + snrDb * 0.1) * noiseStd;
}

function buildSpectrumData(snrDb: number): SpectrumPoint[] {
  const result: SpectrumPoint[] = [];

  for (let i = -32; i < 32; i++) {
    const type = classifyCarrier(i);
    let power: number;

    switch (type) {
      case 'guard':
        power = -80;
        break;
      case 'dc':
        power = -60;
        break;
      case 'pilot':
        power = -5;
        break;
      case 'data':
        power = -10 + deterministicNoise(i, snrDb);
        break;
    }

    result.push({ subcarrier: i, power, type });
  }

  return result;
}

// Recharts CustomTooltip for clean formatting
interface TooltipPayload {
  payload?: SpectrumPoint;
}

function CustomTooltip({
  active,
  payload,
  isDark,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  isDark: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0].payload;
  if (!entry) return null;

  const typeLabel: Record<CarrierType, string> = {
    data: 'Data',
    pilot: 'Pilot',
    dc: 'DC Null',
    guard: 'Guard',
  };

  return (
    <div
      style={{
        backgroundColor: isDark ? '#0f172a' : '#fff',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        borderRadius: 8,
        padding: '8px 12px',
        color: isDark ? '#f1f5f9' : '#0f172a',
        fontSize: 12,
      }}
    >
      <p style={{ margin: 0, fontWeight: 600 }}>Subcarrier {entry.subcarrier}</p>
      <p style={{ margin: '2px 0 0' }}>{typeLabel[entry.type]}</p>
      <p style={{ margin: '2px 0 0' }}>{entry.power.toFixed(1)} dB</p>
    </div>
  );
}

function barFill(type: CarrierType, isDark: boolean): string {
  switch (type) {
    case 'pilot':
      return '#f59e0b';
    case 'dc':
      return '#ef4444';
    case 'guard':
      return isDark ? '#1e293b' : '#94a3b8';
    case 'data':
    default:
      return '#3b82f6';
  }
}

export default function SpectrogramView() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [snrDb, setSnrDb] = useState(20);

  // Hydration guard - next-themes resolves theme client-side only
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  const spectrumData = useMemo(() => buildSpectrumData(snrDb), [snrDb]);

  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">
            OFDM Spectrum Snapshot
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md">
            Frequency-domain power per subcarrier. FFT=64, 48 occupied carriers,
            4 pilots at ±7 and ±21, DC null at 0, guard bands at edges.
          </p>
        </div>

        {/* SNR slider */}
        <div className="min-w-[160px]">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            SNR: {snrDb} dB
          </label>
          <input
            type="range"
            min={0}
            max={30}
            step={1}
            value={snrDb}
            onChange={(e) => setSnrDb(Number(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>0 dB</span>
            <span>30 dB</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ height: 280 }} className="w-full">
        <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height="100%">
          <BarChart
            data={spectrumData}
            barCategoryGap={0}
            barGap={0}
            margin={{ top: 8, right: 8, left: 0, bottom: 24 }}
          >
            <CartesianGrid
              vertical={false}
              stroke={gridColor}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="subcarrier"
              interval={7}
              stroke={axisColor}
              tick={{ fontSize: 11, fill: axisColor }}
              label={{
                value: 'Subcarrier Index',
                position: 'insideBottom',
                offset: -14,
                fill: axisColor,
                fontSize: 12,
              }}
            />
            <YAxis
              domain={[-90, 5]}
              stroke={axisColor}
              tick={{ fontSize: 11, fill: axisColor }}
              tickFormatter={(v: number) => `${v}`}
              label={{
                value: 'Power (dB)',
                angle: -90,
                position: 'insideLeft',
                offset: 12,
                fill: axisColor,
                fontSize: 12,
              }}
              width={52}
            />
            <Tooltip
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              content={(props: any) => (
                <CustomTooltip
                  active={props.active}
                  payload={props.payload}
                  isDark={isDark}
                />
              )}
              cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
            />
            <Bar dataKey="power" isAnimationActive={false}>
              {spectrumData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={barFill(entry.type, isDark)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center mt-4 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-blue-500" />
          Data
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-amber-500" />
          Pilot
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-red-500" />
          DC Null
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: isDark ? '#1e293b' : '#94a3b8' }}
          />
          Guard
        </div>
      </div>
    </div>
  );
}
