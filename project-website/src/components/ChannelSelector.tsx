"use client";

import React from "react";
import { useSimulation } from "./SimulationContext";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Maps the full channel name from the JSON to a compact display label.
 * Falls back to the raw name for any unrecognised channel.
 */
function getDisplayName(channelName: string): string {
  const map: Record<string, string> = {
    "AWGN": "AWGN",
    "Rayleigh": "Rayleigh",
    "Rician (K=6.0dB)": "Rician K=6",
    "Rician (K=10.0dB)": "Rician K=10",
    "FSPL (2.0m)": "FSPL 2m",
  };
  return map[channelName] ?? channelName;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ChannelSelector() {
  const { selectedChannel, setSelectedChannel, channelNames, loading } =
    useSimulation();

  // Loading state: render skeleton buttons that match the expected channel count.
  if (loading) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
          Channel Model:
        </span>
        {/* Render 5 skeleton pulses — one per expected channel. */}
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse bg-slate-200 dark:bg-slate-700 h-8 w-20 rounded-lg"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  // Empty state: no simulation data was loaded.
  if (channelNames.length === 0) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
          Channel Model:
        </span>
        <span className="text-sm text-slate-500 dark:text-slate-400 italic">
          No simulation data
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Channel model selector">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
        Channel Model:
      </span>

      {channelNames.map((name) => {
        const isSelected = name === selectedChannel;
        return (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedChannel(name)}
            aria-pressed={isSelected}
            className={[
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              isSelected
                ? "bg-blue-600 text-white"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700",
            ].join(" ")}
          >
            {getDisplayName(name)}
          </button>
        );
      })}
    </div>
  );
}
