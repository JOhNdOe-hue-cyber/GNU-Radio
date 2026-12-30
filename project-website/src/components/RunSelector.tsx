"use client";

import React from "react";
import { useRunBrowser } from "./RunBrowserContext";
import type { RunManifestEntry } from "./RunBrowserContext";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatOptionLabel(entry: RunManifestEntry): string {
  const papr =
    entry.papr_db !== null ? `${entry.papr_db.toFixed(1)} dB` : "N/A";
  const snr =
    entry.snr_db !== null ? `${entry.snr_db.toFixed(1)} dB` : "N/A";
  const description = entry.description || "No description";
  return `${entry.run_id} — PAPR: ${papr} | SNR: ${snr} | ${description}`;
}

function hasFullData(entry: RunManifestEntry): boolean {
  return (
    entry.has_data.constellation &&
    entry.has_data.spectrum &&
    entry.has_data.time_series
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function RunSelector() {
  const { selectedRunId, setSelectedRunId, runManifest, loadingManifest, loadingRun } =
    useRunBrowser();

  const fullRuns = runManifest.filter(hasFullData);
  const metricsOnlyRuns = runManifest.filter((e) => !hasFullData(e));

  if (loadingManifest) {
    return (
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Test Run:
        </span>
        <div className="animate-pulse bg-slate-200 dark:bg-slate-700 h-9 w-64 rounded-lg" />
      </div>
    );
  }

  if (runManifest.length === 0) {
    return (
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Test Run:
        </span>
        <span className="text-sm text-slate-500 dark:text-slate-400 italic">
          No runs available
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 mb-6 flex-wrap">
      <label
        htmlFor="run-selector"
        className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
      >
        Test Run:
      </label>

      <select
        id="run-selector"
        value={selectedRunId ?? ""}
        onChange={(e) => setSelectedRunId(e.target.value)}
        className={[
          "bg-white dark:bg-slate-800",
          "border border-slate-300 dark:border-slate-600",
          "rounded-lg px-3 py-2",
          "text-slate-900 dark:text-slate-100",
          "text-sm",
          "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
          "transition-colors",
          "min-w-0 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg",
        ].join(" ")}
        aria-label="Select hardware test run"
      >
        {fullRuns.length > 0 && (
          <optgroup label="Full Data (Constellation + Spectrum + Time Series)">
            {fullRuns.map((entry) => (
              <option key={entry.run_id} value={entry.run_id}>
                {formatOptionLabel(entry)}
              </option>
            ))}
          </optgroup>
        )}

        {metricsOnlyRuns.length > 0 && (
          <optgroup label="Metrics Only">
            {metricsOnlyRuns.map((entry) => (
              <option key={entry.run_id} value={entry.run_id}>
                {formatOptionLabel(entry)}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      {loadingRun && (
        <span
          className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5"
          aria-live="polite"
          aria-label="Loading run data"
        >
          {/* Simple CSS spinner — no external dependency required */}
          <span
            className="inline-block w-3.5 h-3.5 border-2 border-slate-400 dark:border-slate-500 border-t-blue-500 rounded-full animate-spin"
            aria-hidden="true"
          />
          Loading...
        </span>
      )}
    </div>
  );
}
