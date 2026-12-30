"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useWalkthrough } from "../PacketWalkthroughContext";
import {
  textToBits,
  bitsToQpskSymbols,
  qpskToSubcarriers,
  ifft64,
  addCyclicPrefix,
  addNoise,
} from "../canvas/ofdmMath";
import { drawWaveform } from "../canvas/drawWaveform";

const isDark = true;

export default function StageTransmit() {
  const { inputText, noiseLevel, setNoiseLevel } = useWalkthrough();

  const cleanRef = useRef<HTMLCanvasElement>(null);
  const noisyRef = useRef<HTMLCanvasElement>(null);

  // Compute pipeline up to transmission
  const bits = textToBits(inputText);
  const symbols = bitsToQpskSymbols(bits);
  const subcarriers = qpskToSubcarriers(symbols);
  const timeDomain = ifft64(subcarriers);
  const withCP = addCyclicPrefix(timeDomain, 16);
  const noisy = addNoise(withCP, noiseLevel, 42);

  const redrawClean = useCallback(() => {
    const canvas = cleanRef.current;
    if (!canvas) return;
    drawWaveform(canvas, {
      signal: withCP,
      isDark,
      cpLen: 16,
      showCP: true,
      label: "Transmitted signal (clean)",
      primaryColor: isDark ? "#22c55e" : "#16a34a",
    });
  }, [withCP]);

  const redrawNoisy = useCallback(() => {
    const canvas = noisyRef.current;
    if (!canvas) return;
    drawWaveform(canvas, {
      signal: noisy,
      overlay: withCP,
      isDark,
      cpLen: 16,
      showCP: false,
      label: "Received signal (with channel noise)",
      primaryColor: isDark ? "#f97316" : "#ea580c",
      overlayColor: isDark ? "#22c55e40" : "#16a34a40",
    });
  }, [noisy, withCP]);

  useEffect(() => { redrawClean(); }, [redrawClean]);
  useEffect(() => { redrawNoisy(); }, [redrawNoisy]);

  const noisePct = Math.round(noiseLevel * 100);
  const snrEst = Math.round(30 * (1 - noiseLevel));

  return (
    <div className="space-y-4">
      {/* Teaching text */}
      <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
        <p className="text-sm text-orange-200 leading-relaxed">
          <span className="font-bold text-orange-300">Step 3 — Transmit.</span>{" "}
          The digital signal becomes an analog radio wave. In the real world (and this model),
          the channel adds thermal noise to every sample — randomizing small amplitude perturbations.
          Drag the slider to simulate more or less noise.
        </p>
      </div>

      {/* Clean waveform */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Transmitted (clean)
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 90 }}
        >
          <canvas ref={cleanRef} style={{ width: "100%", height: 90 }} className="block" />
        </div>
      </div>

      {/* Noise slider */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
        <div className="flex justify-between mb-2">
          <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Channel Noise Level
          </label>
          <div className="flex gap-3 text-xs font-mono">
            <span className="text-orange-400">{noisePct}%</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">Est. SNR ≈ <span className="text-blue-400">{snrEst} dB</span></span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={noiseLevel}
          onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
          className="w-full h-2 rounded-full appearance-none bg-slate-700 accent-orange-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-600 mt-0.5">
          <span>No noise (ideal)</span>
          <span>Very noisy</span>
        </div>
      </div>

      {/* Noisy waveform */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Received (after channel)
          <span className="ml-2 text-slate-500 font-normal normal-case">
            orange = received · faint green = original
          </span>
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 90 }}
        >
          <canvas ref={noisyRef} style={{ width: "100%", height: 90 }} className="block" />
        </div>
      </div>
    </div>
  );
}
