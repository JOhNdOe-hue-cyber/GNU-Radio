"use client";

import React from 'react';
import { useSimulation, getChannelColor, getChannelShortName, type ChannelData } from './SimulationContext';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getBerAtSnr(channel: ChannelData, targetSnr: number): number | null {
  const idx = channel.snr_db.findIndex(s => Math.abs(s - targetSnr) < 1.1);
  if (idx < 0) return null;
  return channel.ber[idx] ?? null;
}

function meanOf(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function formatBer(val: number | null): string {
  if (val === null) return '—';
  if (val < 1e-5) return '<10⁻⁵';
  return val.toExponential(2);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SimulationPerformanceTable() {
  const { simulationData, channelNames, selectedChannel, setSelectedChannel, loading, error } =
    useSimulation();

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">
          Channel Model Comparison
        </h3>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-10 bg-slate-100 dark:bg-slate-800 rounded animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !simulationData) {
    return (
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
        <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">
          Channel Model Comparison
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Simulation data not available. Run{' '}
          <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs">
            python tools/channel_simulations.py
          </code>{' '}
          to generate.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
      <h3 className="text-xl font-bold mb-1 text-slate-800 dark:text-slate-100">
        Channel Model Comparison
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        Click a row to select a channel. Metrics derived from theoretical simulation (OFDM, QPSK, FFT=64).
      </p>

      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase tracking-wide text-xs">
              <th className="px-4 py-3 text-left font-semibold">Channel Model</th>
              <th className="px-4 py-3 text-right font-semibold">BER @10 dB</th>
              <th className="px-4 py-3 text-right font-semibold">BER @20 dB</th>
              <th className="px-4 py-3 text-right font-semibold">Mean PAPR</th>
              <th className="px-4 py-3 text-right font-semibold">Best Eff.</th>
            </tr>
          </thead>
          <tbody>
            {channelNames.map((name) => {
              const ch = simulationData.channels[name];
              if (!ch) return null;

              const isSelected = name === selectedChannel;
              const ber10 = getBerAtSnr(ch, 10);
              const ber20 = getBerAtSnr(ch, 20);
              const meanPapr = meanOf(ch.papr_db);
              const bestEff  = Math.max(...ch.efficiency);

              return (
                <tr
                  key={name}
                  onClick={() => setSelectedChannel(name)}
                  className={[
                    'border-t border-slate-100 dark:border-slate-800 transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-900/20 font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50',
                  ].join(' ')}
                >
                  {/* Channel name with color dot */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: getChannelColor(name) }}
                      />
                      <span className="text-slate-800 dark:text-slate-200">
                        {getChannelShortName(name)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-300">
                    {formatBer(ber10)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-300">
                    {formatBer(ber20)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                    {meanPapr.toFixed(2)} dB
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                    {bestEff.toFixed(3)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2">
        BER: bit error rate · PAPR: peak-to-average power ratio (dB) · Eff: spectral efficiency (bits/s/Hz)
      </p>
    </div>
  );
}
