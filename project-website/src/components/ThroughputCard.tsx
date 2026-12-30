"use client";

import { useEffect, useState } from 'react';
import { TrendingUp, Zap } from 'lucide-react';

interface ThroughputData {
  summary: {
    total_runs: number;
    runs_analyzed: number;
    generated_at: string;
    data_source: string;
  };
  throughput: {
    avg_throughput_bps: number;
    avg_throughput_kbps: number;
    spectral_efficiency: number;
    unit: string;
  };
  packets: {
    total_packets_all_runs: number;
    avg_packets_per_run: number;
  };
}

export default function ThroughputCard() {
  const [data, setData] = useState<ThroughputData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/aggregated_hardware_data.json')
      .then(res => res.json())
      .then((jsonData: ThroughputData) => {
        setData(jsonData);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load throughput data", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-64 rounded-xl transition-colors"></div>
    );
  }

  if (!data || !data.throughput.avg_throughput_kbps) {
    return (
      <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-xl text-center text-slate-500 dark:text-slate-400">
        Failed to load throughput data
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <h3 className="text-xl font-bold mb-6 text-center text-slate-800 dark:text-slate-100">
        Throughput & Efficiency
        <span className="block text-sm font-normal text-slate-500 dark:text-slate-400 mt-1">
          Hardware wireless performance
        </span>
      </h3>

      <div className="space-y-4">
        {/* Main Throughput */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-5 rounded-lg transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider">
              Average Throughput
            </p>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            {data.throughput.avg_throughput_kbps.toFixed(2)}
            <span className="text-lg font-normal text-slate-500 dark:text-slate-400"> kbps</span>
          </p>
        </div>

        {/* Spectral Efficiency */}
        {data.throughput.spectral_efficiency && (
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-5 rounded-lg transition-colors">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
              <p className="text-sm text-green-600 dark:text-green-400 font-semibold uppercase tracking-wider">
                Spectral Efficiency
              </p>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-50">
              {data.throughput.spectral_efficiency.toFixed(4)}
              <span className="text-lg font-normal text-slate-500 dark:text-slate-400"> {data.throughput.unit}</span>
            </p>
          </div>
        )}

        {/* Packet Statistics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg transition-colors">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Total Packets
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {data.packets.total_packets_all_runs.toLocaleString()}
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg transition-colors">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Avg per Run
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {data.packets.avg_packets_per_run?.toFixed(0).toLocaleString() ?? 'N/A'}
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-2">
          Data from {data.summary.total_runs} test run{data.summary.total_runs !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
