"use client";

import React, { createContext, useContext, useState } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WalkthroughState {
  stage: number;        // 0–4
  inputText: string;    // default "Hello"
  noiseLevel: number;   // 0–1
  eqEnabled: boolean;
}

export interface WalkthroughContextType extends WalkthroughState {
  setStage: (stage: number) => void;
  nextStage: () => void;
  prevStage: () => void;
  setInputText: (text: string) => void;
  setNoiseLevel: (level: number) => void;
  setEqEnabled: (enabled: boolean) => void;
}

// ---------------------------------------------------------------------------
// Stage metadata
// ---------------------------------------------------------------------------

export const STAGE_LABELS = [
  "Encode",
  "Modulate",
  "Transmit",
  "Receive",
  "Decode",
] as const;

export const STAGE_DESCRIPTIONS = [
  "Text → bits → QPSK symbols",
  "Subcarriers → IFFT → waveform",
  "Clean signal meets the channel",
  "Noisy spectrum → equalize",
  "Noisy symbols → bits → text",
] as const;

export const TOTAL_STAGES = 5;

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const defaultValue: WalkthroughContextType = {
  stage: 0,
  inputText: "Hello",
  noiseLevel: 0.3,
  eqEnabled: true,
  setStage: () => undefined,
  nextStage: () => undefined,
  prevStage: () => undefined,
  setInputText: () => undefined,
  setNoiseLevel: () => undefined,
  setEqEnabled: () => undefined,
};

const WalkthroughContext = createContext<WalkthroughContextType>(defaultValue);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function WalkthroughProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStageRaw] = useState(0);
  const [inputText, setInputText] = useState("Hello");
  const [noiseLevel, setNoiseLevel] = useState(0.15);
  const [eqEnabled, setEqEnabled] = useState(true);

  const setStage = (s: number) =>
    setStageRaw(Math.max(0, Math.min(TOTAL_STAGES - 1, s)));

  const nextStage = () => setStageRaw((s) => Math.min(TOTAL_STAGES - 1, s + 1));
  const prevStage = () => setStageRaw((s) => Math.max(0, s - 1));

  return (
    <WalkthroughContext.Provider
      value={{
        stage,
        inputText,
        noiseLevel,
        eqEnabled,
        setStage,
        nextStage,
        prevStage,
        setInputText,
        setNoiseLevel,
        setEqEnabled,
      }}
    >
      {children}
    </WalkthroughContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Consumer hook
// ---------------------------------------------------------------------------

export function useWalkthrough(): WalkthroughContextType {
  return useContext(WalkthroughContext);
}
