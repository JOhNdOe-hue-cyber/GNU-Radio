"use client";

import { useMemo, useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
} from 'recharts';
import { useSimulation, getChannelColor } from './SimulationContext';

interface EfficiencyPoint {
  snr: number;
  [channel: string]: number;
}

export default function SimulationEfficiencyChart() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { simulationData, channelNames, selectedChannel, loading, error } = useSimulation();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const chartData = useMemo<EfficiencyPoint[]>(() => {
    if (!simulationData) return [];
    return simulationData.snr_range.map((snr, i) => {
      const point: EfficiencyPoint = { snr };
      for (const name of channelNames) {
        const ch = simulationData.channels[name];
        if (ch) point[name] = Math.max(0, ch.efficiency[i] ?? 0);
      }
      return point;
    });
  }, [simulationData, channelNames]);

  if (!mounted || loading) {
    return (
      <div
        className="w-full bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse transition-colors"
        style={{ height: 380 }}
      />
    );
  }

  if (error || !simulationData || chartData.length === 0) {
    return (
      <div
        className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors flex items-center justify-center"
        style={{ height: 380 }}
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No efficiency data available
        </p>
      </div>
    );
  }

  const isDark = resolvedTheme === 'dark';
  const gridColor     = isDark ? '#334155' : '#e2e8f0';
  const axisColor     = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg     = isDark ? '#0f172a' : '#fff';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';
  const brushFill     = isDark ? '#1e293b' : '#f8fafc';

  // QPSK max theoretical: 2 bits × 48 occupied / 64 FFT = 1.5
  const qpskMax = 2 * 48 / 64;

  return (
    <div
      className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors"
      style={{ height: 380 }}
    >
      <h3 className="text-lg font-bold mb-0.5 text-center text-slate-900 dark:text-slate-100">
        Spectral Efficiency vs SNR
      </h3>
      <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-2">
        bits/s/Hz per channel model · Drag brush to zoom
      </p>

      <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height="88%">
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 60, left: 24, bottom: 28 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />

          <XAxis
            dataKey="snr"
            stroke={axisColor}
            tick={{ fill: axisColor, fontSize: 11 }}
            label={{ value: 'SNR (dB)', position: 'insideBottom', offset: -8, fill: axisColor, fontSize: 12 }}
          />

          <YAxis
            domain={[0, Math.ceil(qpskMax * 10) / 10 + 0.1]}
            stroke={axisColor}
            tick={{ fill: axisColor, fontSize: 11 }}
            tickFormatter={(v: number) => v.toFixed(1)}
            label={{ value: 'bits/s/Hz', angle: -90, position: 'insideLeft', offset: 8, fill: axisColor, fontSize: 12 }}
          />

          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any, name: any) => [
              typeof value === 'number' ? `${value.toFixed(3)} bits/s/Hz` : 'N/A',
              name ?? '',
            ]}
            labelFormatter={(label) => `SNR: ${label} dB`}
            contentStyle={{
              backgroundColor: tooltipBg,
              borderRadius: 8,
              border: `1px solid ${tooltipBorder}`,
              color: axisColor,
              fontSize: 12,
            }}
          />

          <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 12 }} />

          {/* Theoretical QPSK maximum reference */}
          <ReferenceLine
            y={qpskMax}
            stroke="#6b7280"
            strokeDasharray="4 2"
            label={{ value: `QPSK max (${qpskMax.toFixed(3)})`, position: 'right', fill: axisColor, fontSize: 10 }}
          />

          {channelNames.map((name) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={getChannelColor(name)}
              strokeWidth={selectedChannel === name ? 3 : 1.5}
              dot={selectedChannel === name ? { r: 3 } : false}
              activeDot={{ r: 5 }}
              name={name}
              connectNulls
            />
          ))}

          <Brush
            dataKey="snr"
            height={20}
            stroke={gridColor}
            fill={brushFill}
            travellerWidth={6}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
