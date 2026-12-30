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
  fft64,
  equalize,
} from "../canvas/ofdmMath";
import { drawSpectrum } from "../canvas/drawSpectrum";

const isDark = true;

export default function StageReceive() {
  const { inputText, noiseLevel, eqEnabled, setEqEnabled } = useWalkthrough();

  const noisySpecRef = useRef<HTMLCanvasElement>(null);
  const cleanSpecRef = useRef<HTMLCanvasElement>(null);

  // Run pipeline
  const bits = textToBits(inputText);
  const symbols = bitsToQpskSymbols(bits);
  const subcarriers = qpskToSubcarriers(symbols);
  const timeDomain = ifft64(subcarriers);
  const withCP = addCyclicPrefix(timeDomain, 16);
  const noisy = addNoise(withCP, noiseLevel, 42);
  const noCp = noisy.slice(16, 80);
  const rxSpectrum = fft64(noCp);
  const eqSpectrum = equalize(rxSpectrum, subcarriers);

  const redrawNoisy = useCallback(() => {
    const canvas = noisySpecRef.current;
    if (!canvas) return;
    drawSpectrum(canvas, {
      bins: rxSpectrum,
      isDark,
      label: "After FFT — noisy spectrum",
    });
  }, [rxSpectrum]);

  const redrawClean = useCallback(() => {
    const canvas = cleanSpecRef.current;
    if (!canvas) return;
    drawSpectrum(canvas, {
      bins: eqEnabled ? eqSpectrum : rxSpectrum,
      isDark,
      label: eqEnabled ? "After equalization — channel corrected" : "No equalization (disabled)",
    });
  }, [rxSpectrum, eqSpectrum, eqEnabled]);

  useEffect(() => { redrawNoisy(); }, [redrawNoisy]);
  useEffect(() => { redrawClean(); }, [redrawClean]);

  return (
    <div className="space-y-4">
      {/* Teaching text */}
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
        <p className="text-sm text-emerald-200 leading-relaxed">
          <span className="font-bold text-emerald-300">Step 4 — Receive.</span>{" "}
          After removing the cyclic prefix, an FFT converts the noisy signal back to the
          frequency domain. <span className="font-bold text-yellow-300">Pilot subcarriers</span> (known
          values) let the receiver estimate what the channel did and undo it — this is equalization.
          Toggle it off to see the difference.
        </p>
      </div>

      {/* Noisy spectrum */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          FFT output (noisy)
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 120 }}
        >
          <canvas ref={noisySpecRef} style={{ width: "100%", height: 120 }} className="block" />
        </div>
      </div>

      {/* Arrow + equalization toggle */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-slate-700" />
        <button
          onClick={() => setEqEnabled(!eqEnabled)}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
            eqEnabled
              ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30"
              : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"
          }`}
        >
          {eqEnabled ? "Equalization ON" : "Equalization OFF"}
        </button>
        <div className="flex-1 h-px bg-slate-700" />
      </div>

      {/* Equalized spectrum */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          {eqEnabled ? "After equalization" : "Without equalization (disabled)"}
        </div>
        <div
          className="rounded-lg overflow-hidden border border-slate-700"
          style={{ height: 120 }}
        >
          <canvas ref={cleanSpecRef} style={{ width: "100%", height: 120 }} className="block" />
        </div>
      </div>

      {/* Info */}
      <div className="text-xs text-slate-500 flex items-start gap-2">
        <span className="text-yellow-500 mt-0.5">●</span>
        <span>
          Yellow pilot bars are fixed reference values known to both TX and RX.
          Their distortion reveals the channel&rsquo;s phase/amplitude response at those frequencies.
        </span>
      </div>
    </div>
  );
}
