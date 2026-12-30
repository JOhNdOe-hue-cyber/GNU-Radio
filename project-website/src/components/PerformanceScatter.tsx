"use client";

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';

interface RunPoint {
  run_id: string;
  snr_db: number;
  papr_db: number;
  throughput_kbps: number;
}

interface PerformanceScatterData {
  individual_runs: Array<{
    run_id: string;
    snr_db: number | null;
    papr_db: number | null;
    throughput_bps: number;
  }>;
  summary: {
    runs_analyzed: number;
  };
}

// Custom tooltip
const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: RunPoint }> }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg">
        <p className="font-bold text-slate-900 dark:text-slate-100">{data.run_id}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          SNR: <span className="font-semibold">{data.snr_db.toFixed(2)} dB</span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          PAPR: <span className="font-semibold">{data.papr_db.toFixed(2)} dB</span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Throughput: <span className="font-semibold">{data.throughput_kbps.toFixed(2)} KB/s</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function PerformanceScatter() {
  const [chartData, setChartData] = useState<RunPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [runsAnalyzed, setRunsAnalyzed] = useState(0);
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
      .then((data: PerformanceScatterData) => {
        // Filter out runs with null SNR or PAPR
        const validRuns = data.individual_runs
          .filter(run => run.snr_db !== null && run.papr_db !== null)
          .map(run => ({
            run_id: run.run_id,
            snr_db: run.snr_db!,
            papr_db: run.papr_db!,
            throughput_kbps: run.throughput_bps / 1000
          }));

        setChartData(validRuns);
        setRunsAnalyzed(data.summary.runs_analyzed);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load performance data", err);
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
          Performance data not available
        </p>
      </div>
    );
  }

  const currentTheme = mounted ? (theme === 'system' ? systemTheme : theme) : 'light';
  const isDark = currentTheme === 'dark';

  // Determine point color based on throughput
  const getPointColor = (throughput_kbps: number) => {
    if (throughput_kbps < 100) return '#f87171'; // red-400 (low)
    if (throughput_kbps < 300) return '#fbbf24'; // yellow-400 (medium)
    return '#34d399'; // green-400 (high)
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? '#334155' : '#e2e8f0'}
          />

          <XAxis
            type="number"
            dataKey="snr_db"
            name="SNR"
            unit=" dB"
            domain={[0, 25]}
            label={{
              value: 'SNR (dB)',
              position: 'insideBottom',
              offset: -10,
              style: { fill: isDark ? '#94a3b8' : '#64748b' }
            }}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b' }}
          />

          <YAxis
            type="number"
            dataKey="papr_db"
            name="PAPR"
            unit=" dB"
            domain={[0, 20]}
            label={{
              value: 'PAPR (dB)',
              angle: -90,
              position: 'insideLeft',
              style: { fill: isDark ? '#94a3b8' : '#64748b' }
            }}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            tick={{ fill: isDark ? '#94a3b8' : '#64748b' }}
          />

          <Tooltip content={<CustomTooltip />} />

          <Legend
            wrapperStyle={{ color: isDark ? '#94a3b8' : '#64748b' }}
            content={() => (
              <div className="flex justify-center gap-4 text-sm mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                    Low (&lt;100 KB/s)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                    Medium (100-300 KB/s)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                    High (&gt;300 KB/s)
                  </span>
                </div>
              </div>
            )}
          />

          {/* Reference lines */}
          <ReferenceLine
            y={10}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            strokeDasharray="3 3"
            label={{
              value: 'Target PAPR',
              position: 'right',
              style: { fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10 }
            }}
          />

          <ReferenceLine
            x={15}
            stroke={isDark ? '#64748b' : '#94a3b8'}
            strokeDasharray="3 3"
            label={{
              value: 'Typical SNR',
              position: 'top',
              style: { fill: isDark ? '#64748b' : '#94a3b8', fontSize: 10 }
            }}
          />

          <Scatter name="Runs" data={chartData}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getPointColor(entry.throughput_kbps)}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-4">
        Measured across {runsAnalyzed} runs
      </p>
    </div>
  );
}
