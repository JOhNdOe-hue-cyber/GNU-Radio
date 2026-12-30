"use client";

import { useEffect, useState } from 'react';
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
  ReferenceLine
} from 'recharts';

interface SpectrumPoint {
  frequency: number;  // MHz
  power: number;      // dBFS
}

interface HardwareSpectrumData {
  best_run: {
    run_id: string;
    spectrum_data: {
      frequencies: number[];
      power_dbfs: number[];
    } | null;
  };
}

export default function HardwareSpectrum() {
  const [chartData, setChartData] = useState<SpectrumPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runId, setRunId] = useState<string>('');
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  useEffect(() => {
    fetch('/data/aggregated_hardware_data.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
      })
      .then((data: HardwareSpectrumData) => {
        if (!data.best_run.spectrum_data) {
          throw new Error('No spectrum data available');
        }

        const { frequencies, power_dbfs } = data.best_run.spectrum_data;
        const formattedData = frequencies.map((freq, index) => ({
          frequency: freq / 1e6, // Convert Hz to MHz
          power: power_dbfs[index]
        }));

        setChartData(formattedData);
        setRunId(data.best_run.run_id);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load spectrum data", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-96 rounded-xl transition-colors"></div>
    );
  }

  if (error || chartData.length === 0) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800">
        <p className="text-yellow-600 dark:text-yellow-400">
          Spectrum data not available for this run
        </p>
      </div>
    );
  }

  const currentTheme = mounted ? (theme === 'system' ? systemTheme : theme) : 'light';
  const isDark = currentTheme === 'dark';

  // Calculate pilot carrier frequencies
  // Subcarrier spacing: 2 MHz / 64 = 31.25 kHz
  const centerFreq = 915; // MHz
  const subcarrierSpacing = 2.0 / 64; // MHz
  const pilotPositions = [21, 7, -7, -21]; // OFDM pilot subcarrier indices
  const pilotFreqs = pilotPositions.map(pos => centerFreq + pos * subcarrierSpacing);

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <defs>
            <linearGradient id="spectrumGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? '#334155' : '#e2e8f0'}
          />

          <XAxis
            dataKey="frequency"
            type="number"
            domain={['dataMin', 'dataMax']}
            label={{
              value: 'Frequency (MHz)',
              position: 'insideBottom',
              offset: -10,
              style: { fill: isDark ? '#94a3b8' : '#64748b' }
            }}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b' }}
          />

          <YAxis
            label={{
              value: 'Power (dBFS)',
              angle: -90,
              position: 'insideLeft',
              style: { fill: isDark ? '#94a3b8' : '#64748b' }
            }}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b' }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#1e293b' : '#ffffff',
              border: `1px solid ${isDark ? '#475569' : '#e2e8f0'}`,
              borderRadius: '0.5rem',
              color: isDark ? '#f1f5f9' : '#0f172a'
            }}
            labelFormatter={(value) => `${Number(value).toFixed(3)} MHz`}
            formatter={(value: number | undefined) =>
              value !== undefined ? [`${value.toFixed(2)} dBFS`, 'Power'] : ['N/A', 'Power']
            }
          />

          <Legend
            wrapperStyle={{ color: isDark ? '#94a3b8' : '#64748b' }}
            formatter={() => `Best run: ${runId}`}
          />

          {/* DC null at center frequency */}
          <ReferenceLine
            x={centerFreq}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            strokeDasharray="3 3"
            label={{
              value: 'DC',
              position: 'top',
              style: { fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10 }
            }}
          />

          {/* Pilot carriers */}
          {pilotFreqs.map((freq, index) => (
            <ReferenceLine
              key={`pilot-${index}`}
              x={freq}
              stroke="#10b981"
              strokeDasharray="2 2"
              strokeOpacity={0.5}
            />
          ))}

          <Line
            type="monotone"
            dataKey="power"
            stroke="#60a5fa"
            strokeWidth={2}
            dot={false}
            fill="url(#spectrumGradient)"
            fillOpacity={1}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
