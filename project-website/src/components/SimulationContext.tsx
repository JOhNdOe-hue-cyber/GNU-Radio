"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface ChannelData {
  snr_db: number[];
  ber: number[];
  papr_db: number[];
  efficiency: number[];
}

export interface ComparisonEntry {
  channel: string;
  snr_db: number;
  ber: number;
  papr_db: number;
  efficiency: number;
}

export interface SimulationParameters {
  fft_len: number;
  cp_len: number;
  occupied_carriers: number;
  modulation: string;
  center_freq_hz: number;
}

export interface SimulationData {
  parameters: SimulationParameters;
  snr_range: number[];
  channels: Record<string, ChannelData>;
  comparison_table: ComparisonEntry[];
}

export interface SimulationContextType {
  selectedChannel: string;
  setSelectedChannel: (ch: string) => void;
  simulationData: SimulationData | null;
  channelNames: string[];
  loading: boolean;
  error: string | null;
}

// ---------------------------------------------------------------------------
// Shared channel color / label map (import from here for consistency)
// ---------------------------------------------------------------------------

export const CHANNEL_COLORS: Record<string, string> = {
  AWGN: "#3b82f6",
  Rayleigh: "#ef4444",
  "Rician (K=6.0dB)": "#10b981",
  "Rician (K=10.0dB)": "#8b5cf6",
  "FSPL (2.0m)": "#f59e0b",
};

export function getChannelColor(name: string): string {
  return CHANNEL_COLORS[name] ?? "#94a3b8";
}

export const CHANNEL_SHORT_NAMES: Record<string, string> = {
  AWGN: "AWGN",
  Rayleigh: "Rayleigh",
  "Rician (K=6.0dB)": "Rician K=6",
  "Rician (K=10.0dB)": "Rician K=10",
  "FSPL (2.0m)": "FSPL 2m",
};

export function getChannelShortName(name: string): string {
  return CHANNEL_SHORT_NAMES[name] ?? name;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const defaultContextValue: SimulationContextType = {
  selectedChannel: "",
  setSelectedChannel: () => undefined,
  simulationData: null,
  channelNames: [],
  loading: false,
  error: null,
};

const SimulationContext =
  createContext<SimulationContextType>(defaultContextValue);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function SimulationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedChannel, setSelectedChannel] = useState<string>("");
  const [simulationData, setSimulationData] = useState<SimulationData | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Derive channel names from loaded data; empty array while loading.
  const channelNames: string[] = simulationData
    ? Object.keys(simulationData.channels)
    : [];

  // Fetch simulation data once on mount.
  useEffect(() => {
    let cancelled = false;

    fetch("/data/channel_simulation_results.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error(
            `Simulation data fetch failed: ${res.status} ${res.statusText}`
          );
        }
        return res.json() as Promise<SimulationData>;
      })
      .then((json) => {
        if (cancelled) return;

        setSimulationData(json);
        setLoading(false);

        // Auto-select "AWGN" if present, otherwise fall back to first channel.
        const names = Object.keys(json.channels ?? {});
        if (names.length > 0) {
          const preferred = names.includes("AWGN") ? "AWGN" : names[0];
          setSelectedChannel(preferred);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Unknown error loading simulation data";
        console.error("[SimulationProvider] Failed to load simulation data:", err);
        setSimulationData(null);
        setError(message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        selectedChannel,
        setSelectedChannel,
        simulationData,
        channelNames,
        loading,
        error,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Consumer hook
// ---------------------------------------------------------------------------

export function useSimulation(): SimulationContextType {
  return useContext(SimulationContext);
}
