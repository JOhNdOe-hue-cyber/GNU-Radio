"use client";

import { useEffect, useState } from 'react';

interface MetricStat {
  mean: number | null;
  std: number;
  min: number;
  max: number;
  values: number[];
}

interface MetricsData {
  summary: {
    total_runs: number;
    runs_analyzed: number;
    generated_at: string;
    data_source: string;
  };
  signal_quality: {
    papr_db: MetricStat;
    snr_db: MetricStat;
    power_dbfs: MetricStat;
    clipping_pct: MetricStat;
    cfo_hz: MetricStat;
    evm_pct: MetricStat;
  };
}

interface MetricCardProps {
  label: string;
  value: number | null;
  std: number | null;
  min: number | null;
  max: number | null;
  unit: string;
  colorClass: string;
}

function MetricCard({ label, value, std, min, max, unit, colorClass }: MetricCardProps) {
  if (value === null) {
    return (
      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg transition-colors">
        <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-2">{label}</p>
        <p className="text-slate-400 dark:text-slate-600 italic">No data available</p>
      </div>
    );
  }

  return (
    <div className={`${colorClass} p-4 rounded-lg transition-colors`}>
      <p className="text-sm font-semibold uppercase tracking-wider mb-2">{label}</p>
      <div className="space-y-1">
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          {value.toFixed(2)} {std !== null && std > 0 && (
            <span className="text-base font-normal text-slate-600 dark:text-slate-400"> ± {std.toFixed(2)}</span>
          )} <span className="text-base font-normal text-slate-500 dark:text-slate-400">{unit}</span>
        </p>
        {min !== null && max !== null && (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Range: {min.toFixed(2)} - {max.toFixed(2)} {unit}
          </p>
        )}
      </div>
    </div>
  );
}

export default function MetricsSummary() {
  const [data, setData] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/aggregated_hardware_data.json')
      .then(res => res.json())
      .then((jsonData: MetricsData) => {
        setData(jsonData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load hardware metrics", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-64 rounded-xl transition-colors"></div>
    );
  }

  if (!data) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-xl text-center text-slate-500 dark:text-slate-400">
        Failed to load hardware metrics
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <h3 className="text-xl font-bold mb-6 text-center text-slate-800 dark:text-slate-100">
        Signal Quality Metrics
        <span className="block text-sm font-normal text-slate-500 dark:text-slate-400 mt-1">
          Measured from {data.summary.total_runs} hardware test runs ({data.summary.runs_analyzed} analyzed)
        </span>
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          label="PAPR"
          value={data.signal_quality.papr_db.mean}
          std={data.signal_quality.papr_db.std}
          min={data.signal_quality.papr_db.min}
          max={data.signal_quality.papr_db.max}
          unit="dB"
          colorClass="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
        />

        <MetricCard
          label="SNR"
          value={data.signal_quality.snr_db.mean}
          std={data.signal_quality.snr_db.std}
          min={data.signal_quality.snr_db.min}
          max={data.signal_quality.snr_db.max}
          unit="dB"
          colorClass="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"
        />

        <MetricCard
          label="Power Level"
          value={data.signal_quality.power_dbfs.mean}
          std={data.signal_quality.power_dbfs.std}
          min={data.signal_quality.power_dbfs.min}
          max={data.signal_quality.power_dbfs.max}
          unit="dBFS"
          colorClass="bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400"
        />

        <MetricCard
          label="Clipping"
          value={data.signal_quality.clipping_pct.mean}
          std={data.signal_quality.clipping_pct.std}
          min={data.signal_quality.clipping_pct.min}
          max={data.signal_quality.clipping_pct.max}
          unit="%"
          colorClass="bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400"
        />
      </div>
    </div>
  );
}
