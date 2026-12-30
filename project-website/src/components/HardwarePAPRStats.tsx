"use client";

import { useEffect, useState } from 'react';

interface HardwarePAPRData {
  summary: {
    total_runs: number;
    runs_analyzed: number;
  };
  signal_quality: {
    papr_db: {
      mean: number;
      std: number;
      min: number;
      max: number;
    };
  };
  best_run: {
    run_id: string;
  };
}

export default function HardwarePAPRStats() {
  const [data, setData] = useState<HardwarePAPRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/data/aggregated_hardware_data.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch data');
        return res.json();
      })
      .then((jsonData: HardwarePAPRData) => {
        setData(jsonData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load hardware PAPR data", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-64 rounded-xl transition-colors"></div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl border border-red-200 dark:border-red-800">
        <p className="text-red-600 dark:text-red-400">Failed to load PAPR statistics</p>
      </div>
    );
  }

  const paprStats = data.signal_quality.papr_db;

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <h3 className="text-xl font-bold mb-6 text-center text-slate-800 dark:text-slate-100">PAPR Statistics</h3>
      <div className="grid grid-cols-2 gap-6">
        {/* Mean PAPR - Primary metric */}
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg transition-colors">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">Average PAPR</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {paprStats.mean?.toFixed(2) ?? 'N/A'}{' '}
            <span className="text-lg font-normal text-slate-500 dark:text-slate-400">dB</span>
          </p>
        </div>

        {/* Max PAPR - Primary metric */}
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg transition-colors">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">Max PAPR</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {paprStats.max?.toFixed(2) ?? 'N/A'}{' '}
            <span className="text-lg font-normal text-slate-500 dark:text-slate-400">dB</span>
          </p>
        </div>

        {/* Min PAPR - Secondary metric */}
        <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg transition-colors">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Min PAPR</p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
            {paprStats.min?.toFixed(2) ?? 'N/A'} dB
          </p>
        </div>

        {/* Std Dev - Secondary metric */}
        <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg transition-colors">
          <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">Std Dev</p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-300">
            {paprStats.std?.toFixed(2) ?? 'N/A'} dB
          </p>
        </div>
      </div>
      <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-4">
        Best run: {data.best_run.run_id} ({data.summary.runs_analyzed} runs analyzed)
      </p>
    </div>
  );
}
