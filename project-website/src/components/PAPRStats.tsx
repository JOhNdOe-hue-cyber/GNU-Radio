"use client";

import { useEffect, useState, useMemo } from 'react';
import { useSimulation } from './SimulationContext';

interface LegacyPAPRData {
  papr_overall_db: number;
  papr_mean_db: number;
  papr_max_db: number;
  papr_min_db: number;
  papr_std_db: number;
  num_symbols_analyzed: number;
}

interface PAPRStat {
  mean: number;
  max: number;
  min: number;
  std: number;
  source: string;
}

function computeStats(values: number[]): { mean: number; max: number; min: number; std: number } {
  if (!values.length) return { mean: 0, max: 0, min: 0, std: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const max  = Math.max(...values);
  const min  = Math.min(...values);
  const std  = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  return { mean, max, min, std };
}

export default function PAPRStats() {
  const { simulationData, selectedChannel, loading: simLoading } = useSimulation();

  const [legacyData, setLegacyData] = useState<LegacyPAPRData | null>(null);
  const [legacyLoading, setLegacyLoading] = useState(false);

  // Load legacy data only if simulation isn't available
  useEffect(() => {
    if (simLoading) return;
    if (simulationData) return;

    const raf = requestAnimationFrame(() => setLegacyLoading(true));
    fetch('/data/papr_data.json')
      .then(res => res.json())
      .then((d: LegacyPAPRData) => { setLegacyData(d); setLegacyLoading(false); })
      .catch(() => setLegacyLoading(false));

    return () => cancelAnimationFrame(raf);
  }, [simLoading, simulationData]);

  const stats = useMemo<PAPRStat | null>(() => {
    if (simulationData && selectedChannel) {
      const ch = simulationData.channels[selectedChannel];
      if (ch?.papr_db?.length) {
        const s = computeStats(ch.papr_db);
        return { ...s, source: `Channel: ${selectedChannel} (SNR 0–30 dB)` };
      }
    }
    if (legacyData) {
      return {
        mean: legacyData.papr_mean_db,
        max:  legacyData.papr_max_db,
        min:  legacyData.papr_min_db,
        std:  legacyData.papr_std_db,
        source: `${legacyData.num_symbols_analyzed} OFDM symbols`,
      };
    }
    return null;
  }, [simulationData, selectedChannel, legacyData]);

  if (simLoading || legacyLoading || !stats) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-48 rounded-xl transition-colors" />
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <h3 className="text-xl font-bold mb-6 text-center text-slate-800 dark:text-slate-100">
        PAPR Statistics
      </h3>

      <div className="grid grid-cols-2 gap-6">
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg transition-colors">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">
            Average PAPR
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {stats.mean.toFixed(2)}{' '}
            <span className="text-lg font-normal text-slate-500 dark:text-slate-400">dB</span>
          </p>
        </div>

        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg transition-colors">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">
            Max PAPR
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {stats.max.toFixed(2)}{' '}
            <span className="text-lg font-normal text-slate-500 dark:text-slate-400">dB</span>
          </p>
        </div>

        <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg transition-colors">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Min PAPR
          </p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
            {stats.min.toFixed(2)} dB
          </p>
        </div>

        <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg transition-colors">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Std Dev
          </p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
            {stats.std.toFixed(2)} dB
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-4">
        {stats.source}
      </p>
    </div>
  );
}
