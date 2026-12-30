"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useWalkthrough } from "../PacketWalkthroughContext";
import { textToBits, bitsToQpskSymbols, qpskToSubcarriers, ifft64, addCyclicPrefix } from "../canvas/ofdmMath";
import { drawSpectrum } from "../canvas/drawSpectrum";
import { drawWaveform } from "../canvas/drawWaveform";

const isDark = true;

export default function StageModulate() {
  const { inputText } = useWalkthrough();

  const spectrumRef = useRef<HTMLCanvasElement>(null);
  const waveformRef = useRef<HTMLCanvasElement>(null);

  const bits = textToBits(inputText);
  const symbols = bitsToQpskSymbols(bits);
  const subcarriers = qpskToSubcarriers(symbols);
  const timeDomain = ifft64(subcarriers);
  const withCP = addCyclicPrefix(timeDomain, 16);

  const redrawSpectrum = useCallback(() => {
    const canvas = spectrumRef.current;
    if (!canvas) return;
    drawSpectrum(canvas, { bins: subcarriers, isDark, label: "Frequency domain (IFFT input)" });
  }, [subcarriers]);

  const redrawWaveform = useCallback(() => {
    const canvas = waveformRef.current;
    if (!canvas) return;
    drawWaveform(canvas, {
      signal: withCP,
      isDark,
      cpLen: 16,
      showCP: true,
      label: "Time domain (IFFT output + cyclic prefix)",
    });
  }, [withCP]);

  useEffect(() => { redrawSpectrum(); }, [redrawSpectrum]);
  useEffect(() => { redrawWaveform(); }, [redrawWaveform]);

  return (
    <div className="space-y-4">
      {/* Teaching text */}
      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
        <p className="text-sm text-purple-200 leading-relaxed">
          <span className="font-bold text-purple-300">Step 2 — Modulate.</span>{" "}
          Each QPSK symbol is placed on a separate subcarrier. The IFFT converts all 64 frequency-domain values
          into a single time-domain waveform. The first 16 samples (cyclic prefix) are a copy of the tail —
          they prevent inter-symbol interference.
        </p>
      </div>

      {/* Frequency spectrum */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Frequency domain — 64 subcarriers
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 120 }}
        >
          <canvas ref={spectrumRef} style={{ width: "100%", height: 120 }} className="block" />
        </div>
      </div>

      {/* Arrow */}
      <div className="flex items-center gap-2 text-slate-400 text-sm">
        <div className="flex-1 h-px bg-slate-700" />
        <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 font-mono text-xs">
          64-point IFFT
        </span>
        <div className="flex-1 h-px bg-slate-700" />
      </div>

      {/* Time-domain waveform */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Time domain — 80 samples (64 + 16 CP)
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 110 }}
        >
          <canvas ref={waveformRef} style={{ width: "100%", height: 110 }} className="block" />
        </div>
      </div>

      {/* Parameter badge */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["FFT size", "64"],
          ["CP length", "16"],
          ["Symbol length", "80 samples"],
          ["Data carriers", "47"],
          ["Pilots", "4"],
        ].map(([k, v]) => (
          <span key={k} className="bg-slate-800 border border-slate-700 rounded px-2 py-0.5 font-mono text-slate-400">
            <span className="text-slate-500">{k}: </span>{v}
          </span>
        ))}
      </div>
    </div>
  );
}
