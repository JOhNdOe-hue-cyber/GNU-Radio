"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface RunManifestEntry {
  run_id: string;
  timestamp: number | null;
  papr_db: number | null;
  snr_db: number | null;
  throughput_bps: number | null;
  description: string;
  environment: string;
  distance_m: number | null;
  has_data: {
    constellation: boolean;
    spectrum: boolean;
    time_series: boolean;
  };
}

export interface RunData {
  run_id: string;
  metadata: {
    test_description: string;
    distance_m: number;
    environment: string;
    session_start_time: number;
  } | null;
  signal_quality: {
    papr_db: number | null;
    snr_db: number | null;
    power_dbfs: number | null;
    clipping_pct: number | null;
    cfo_hz: number | null;
    evm_pct: number | null;
  } | null;
  baseline: {
    total_packets: number;
    throughput_bps: number;
    timestamp: string | null;
  } | null;
  constellation: Array<{ i: number; q: number }> | null;
  spectrum: { frequencies_mhz: number[]; power_dbfs: number[] } | null;
  time_series: {
    elapsed_seconds: number[];
    papr_db: number[];
    snr_db: number[];
  } | null;
  has_data: {
    constellation: boolean;
    spectrum: boolean;
    time_series: boolean;
  };
}

export interface RunBrowserContextType {
  selectedRunId: string | null;
  setSelectedRunId: (id: string) => void;
  runManifest: RunManifestEntry[];
  runData: RunData | null;
  loadingManifest: boolean;
  loadingRun: boolean;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const defaultContextValue: RunBrowserContextType = {
  selectedRunId: null,
  setSelectedRunId: () => undefined,
  runManifest: [],
  runData: null,
  loadingManifest: false,
  loadingRun: false,
};

const RunBrowserContext =
  createContext<RunBrowserContextType>(defaultContextValue);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface AggregatedManifestResponse {
  runs_manifest?: RunManifestEntry[];
}

export function RunBrowserProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedRunId, setSelectedRunIdState] = useState<string | null>(null);
  const [runManifest, setRunManifest] = useState<RunManifestEntry[]>([]);
  const [runData, setRunData] = useState<RunData | null>(null);
  const [loadingManifest, setLoadingManifest] = useState<boolean>(true);
  const [loadingRun, setLoadingRun] = useState<boolean>(false);

  // LRU-style cache: run_id → RunData, persists for the lifetime of the provider.
  const runCacheRef = useRef<Map<string, RunData>>(new Map());

  // Fetch the manifest once on mount.
  useEffect(() => {
    let cancelled = false;

    fetch("/data/aggregated_hardware_data.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            `Manifest fetch failed: ${res.status} ${res.statusText}`
          );
        }
        return res.json() as Promise<AggregatedManifestResponse>;
      })
      .then((json) => {
        if (cancelled) return;

        const manifest: RunManifestEntry[] = Array.isArray(json.runs_manifest)
          ? json.runs_manifest
          : [];

        setRunManifest(manifest);
        setLoadingManifest(false);

        // Auto-select the first run when the manifest loads.
        if (manifest.length > 0 && manifest[0].run_id) {
          setSelectedRunIdState(manifest[0].run_id);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("[RunBrowserProvider] Failed to load manifest:", err);
        setRunManifest([]);
        setLoadingManifest(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch per-run data whenever the selected run changes.
  const setSelectedRunId = useCallback((id: string) => {
    setSelectedRunIdState(id);
  }, []);

  useEffect(() => {
    if (!selectedRunId) return;

    // Cache hit: serve immediately without a network round-trip.
    const cached = runCacheRef.current.get(selectedRunId);
    if (cached) {
      setRunData(cached);
      return;
    }

    let cancelled = false;
    setLoadingRun(true);

    fetch(`/data/runs/${selectedRunId}.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            `Run fetch failed: ${res.status} ${res.statusText}`
          );
        }
        return res.json() as Promise<RunData>;
      })
      .then((data) => {
        if (cancelled) return;
        runCacheRef.current.set(selectedRunId, data);
        setRunData(data);
        setLoadingRun(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error(
          `[RunBrowserProvider] Failed to load run "${selectedRunId}":`,
          err
        );
        setRunData(null);
        setLoadingRun(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedRunId]);

  return (
    <RunBrowserContext.Provider
      value={{
        selectedRunId,
        setSelectedRunId,
        runManifest,
        runData,
        loadingManifest,
        loadingRun,
      }}
    >
      {children}
    </RunBrowserContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Consumer hook
// ---------------------------------------------------------------------------

export function useRunBrowser(): RunBrowserContextType {
  return useContext(RunBrowserContext);
}
