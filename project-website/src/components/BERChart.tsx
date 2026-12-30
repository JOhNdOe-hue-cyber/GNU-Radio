"use client";

import { useEffect, useState, useMemo } from 'react';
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

// ---------------------------------------------------------------------------
// Theoretical BER helpers
// ---------------------------------------------------------------------------

const erfc = (x: number): number => {
  const a1 =  0.254829592, a2 = -0.284496736, a3 =  1.421413741;
  const a4 = -1.453152027, a5 =  1.061405429, p  =  0.3275911;
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + p * x);
  const y = 1 - (((((a5*t + a4)*t) + a3)*t + a2)*t + a1)*t * Math.exp(-x*x);
  return sign * y;
};

function theoreticalBPSK(snrDb: number): number {
  const snr = Math.pow(10, snrDb / 10);
  return 0.5 * erfc(Math.sqrt(snr));
}

function theoreticalQPSK(snrDb: number): number {
  const snr = Math.pow(10, snrDb / 10);
  return 0.5 * erfc(Math.sqrt(snr / 2));
}

// ---------------------------------------------------------------------------
// Fallback BER data type (ber_data.json)
// ---------------------------------------------------------------------------
interface LegacyBERData {
  snr_db: number[];
  ber: number[];
}

// ---------------------------------------------------------------------------
// Chart data shape — dynamic channel keys plus two theoretical curves.
// ---------------------------------------------------------------------------
interface BERChartPoint {
  snr: number;
  theoreticalBPSK: number;
  theoreticalQPSK: number;
  [channel: string]: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BERChart() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { simulationData, channelNames, selectedChannel, loading: simLoading } = useSimulation();

  // Fallback: single-curve legacy data
  const [legacyData, setLegacyData] = useState<LegacyBERData | null>(null);
  const [legacyLoading, setLegacyLoading] = useState(false);

  // Mount guard for SSR hydration
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Load legacy data only if simulation isn't available
  useEffect(() => {
    if (simLoading) return;
    if (simulationData) return; // simulation loaded — no need for fallback

    const raf = requestAnimationFrame(() => setLegacyLoading(true));
    fetch('/data/ber_data.json')
      .then(res => res.json())
      .then((data: LegacyBERData) => { setLegacyData(data); setLegacyLoading(false); })
      .catch(() => setLegacyLoading(false));

    return () => cancelAnimationFrame(raf);
  }, [simLoading, simulationData]);

  // Build chart data from simulation channels
  const simChartData = useMemo<BERChartPoint[]>(() => {
    if (!simulationData) return [];

    return simulationData.snr_range.map((snr, i) => {
      const point: BERChartPoint = {
        snr,
        theoreticalBPSK: theoreticalBPSK(snr),
        theoreticalQPSK: theoreticalQPSK(snr),
      };
      for (const name of channelNames) {
        const ch = simulationData.channels[name];
        if (ch) point[name] = Math.max(ch.ber[i] ?? 1e-6, 1e-6);
      }
      return point;
    });
  }, [simulationData, channelNames]);

  // Build legacy fallback chart data
  const legacyChartData = useMemo<BERChartPoint[]>(() => {
    if (!legacyData) return [];
    return legacyData.snr_db.map((snr, i) => ({
      snr,
      'Simulated OFDM': Math.max(legacyData.ber[i] ?? 1e-6, 1e-6),
      theoreticalBPSK: theoreticalBPSK(snr),
      theoreticalQPSK: theoreticalQPSK(snr),
    }));
  }, [legacyData]);

  // Determine which dataset to render
  const usingSimulation = !!(simulationData && simChartData.length > 0);
  const chartData = usingSimulation ? simChartData : legacyChartData;
  const displayChannels = usingSimulation ? channelNames : ['Simulated OFDM'];

  const loading = simLoading || (!simulationData && legacyLoading);

  if (!mounted || loading) {
    return (
      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse flex items-center justify-center transition-colors" style={{ height: 480 }}>
        <span className="text-slate-400 font-medium">Loading BER Data…</span>
      </div>
    );
  }

  const isDark = resolvedTheme === 'dark';
  const gridColor    = isDark ? '#334155' : '#e2e8f0';
  const axisColor    = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg    = isDark ? '#0f172a' : '#fff';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';
  const brushFill    = isDark ? '#1e293b' : '#f8fafc';

  return (
    <div
      className="w-full bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors"
      style={{ height: 480 }}
    >
      <h3 className="text-lg font-bold mb-1 text-center text-slate-900 dark:text-slate-100">
        Bit Error Rate vs SNR
      </h3>
      <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-3">
        Drag the brush below to zoom · Select a channel model above to highlight
      </p>

      <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height="90%">
        <LineChart
          data={chartData}
          margin={{ top: 8, right: 60, left: 24, bottom: 30 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />

          <XAxis
            dataKey="snr"
            stroke={axisColor}
            tick={{ fill: axisColor, fontSize: 11 }}
            label={{ value: 'SNR (dB)', position: 'insideBottom', offset: -8, fill: axisColor, fontSize: 12 }}
          />
          <YAxis
            stroke={axisColor}
            tick={{ fill: axisColor, fontSize: 11 }}
            tickFormatter={(v: number) => v.toExponential(0)}
            label={{ value: 'BER', angle: -90, position: 'insideLeft', offset: 8, fill: axisColor, fontSize: 12 }}
            scale="log"
            domain={[1e-6, 1]}
            allowDataOverflow
          />

          <Tooltip
            formatter={(value: number | undefined) => [value !== undefined ? value.toExponential(2) : 'N/A', '']}
            labelFormatter={(label) => `SNR: ${label} dB`}
            contentStyle={{
              backgroundColor: tooltipBg,
              borderRadius: 8,
              border: `1px solid ${tooltipBorder}`,
              color: axisColor,
              fontSize: 12,
            }}
          />

          <Legend verticalAlign="top" height={40} wrapperStyle={{ fontSize: 12 }} />

          {/* Reference line at BER = 10⁻³ */}
          <ReferenceLine
            y={0.001}
            stroke="#6b7280"
            strokeDasharray="4 2"
            label={{ value: 'BER=10⁻³', position: 'right', fill: axisColor, fontSize: 10 }}
          />

          {/* One line per channel */}
          {displayChannels.map((name) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={getChannelColor(name)}
              strokeWidth={usingSimulation && selectedChannel === name ? 3 : 1.5}
              dot={usingSimulation && selectedChannel === name ? { r: 3 } : false}
              activeDot={{ r: 5 }}
              name={name}
              connectNulls
            />
          ))}

          {/* Theoretical reference curves */}
          <Line
            type="monotone"
            dataKey="theoreticalBPSK"
            stroke="#6b7280"
            strokeWidth={1.5}
            strokeDasharray="5 5"
            dot={false}
            name="Theory BPSK"
          />
          <Line
            type="monotone"
            dataKey="theoreticalQPSK"
            stroke="#9ca3af"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            dot={false}
            name="Theory QPSK"
          />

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
