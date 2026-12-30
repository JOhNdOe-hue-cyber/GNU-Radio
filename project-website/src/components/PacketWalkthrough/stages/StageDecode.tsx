"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useWalkthrough } from "../PacketWalkthroughContext";
import { runPipeline } from "../canvas/ofdmMath";
import { drawConstellation } from "../canvas/drawConstellation";

const isDark = true;

export default function StageDecode() {
  const { inputText, noiseLevel, eqEnabled } = useWalkthrough();

  const constellationRef = useRef<HTMLCanvasElement>(null);

  const result = runPipeline(inputText, noiseLevel, eqEnabled, 42);

  const redrawConstellation = useCallback(() => {
    const canvas = constellationRef.current;
    if (!canvas) return;
    drawConstellation(canvas, {
      symbols: result.decodedSymbols,
      isDark,
      showDecisionBoundaries: true,
      showLabels: true,
    });
  }, [result.decodedSymbols]);

  useEffect(() => { redrawConstellation(); }, [redrawConstellation]);

  // Compare sent vs received bits
  const sentBits = result.bits;
  const receivedBits = result.decodedBits;
  const errorCount = sentBits.reduce((acc, b, i) => acc + (b !== (receivedBits[i] ?? 0) ? 1 : 0), 0);
  const berPct = sentBits.length > 0
    ? ((errorCount / sentBits.length) * 100).toFixed(1)
    : "0.0";

  // Compare sent vs received chars
  const sentText = inputText.slice(0, 20);
  const receivedText = result.decodedText;

  return (
    <div className="space-y-4">
      {/* Teaching text */}
      <div className="bg-violet-500/10 border border-violet-500/30 rounded-xl p-4">
        <p className="text-sm text-violet-200 leading-relaxed">
          <span className="font-bold text-violet-300">Step 5 — Decode.</span>{" "}
          Each received symbol (dot) is assigned to the nearest quadrant — that gives 2 bits.
          Decision boundaries (dashed lines) separate the 4 regions. Symbols that cross a boundary
          become bit errors. Increase noise to push dots across the lines.
        </p>
      </div>

      {/* Noisy constellation */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Received constellation (with decision boundaries)
          <span className="ml-2 font-normal text-slate-500 normal-case">
            blue = correct · red = error
          </span>
        </div>
        <div className="flex justify-center">
          <div
            className="rounded-lg overflow-hidden border border-slate-700"
            style={{ width: 200, height: 200 }}
          >
            <canvas
              ref={constellationRef}
              style={{ width: 200, height: 200 }}
              className="block"
            />
          </div>
        </div>
      </div>

      {/* BER stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-3">
          <div className="text-lg font-bold font-mono text-white">{sentBits.length}</div>
          <div className="text-xs text-slate-400">bits sent</div>
        </div>
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-3">
          <div className={`text-lg font-bold font-mono ${errorCount === 0 ? "text-emerald-400" : "text-red-400"}`}>
            {errorCount}
          </div>
          <div className="text-xs text-slate-400">bit errors</div>
        </div>
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-3">
          <div className={`text-lg font-bold font-mono ${errorCount === 0 ? "text-emerald-400" : "text-red-400"}`}>
            {berPct}%
          </div>
          <div className="text-xs text-slate-400">BER</div>
        </div>
      </div>

      {/* Text comparison */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Sent</div>
            <div className="font-mono text-white break-all">
              {sentText.split("").map((ch, i) => {
                const receivedCh = receivedText[i];
                const match = receivedCh === ch;
                return (
                  <span key={i} className={match ? "text-white" : "text-red-400 bg-red-400/10"}>
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">Received</div>
            <div className="font-mono break-all">
              {sentText.split("").map((ch, i) => {
                const receivedCh = receivedText[i] ?? "?";
                const match = receivedCh === ch;
                return (
                  <span key={i} className={match ? "text-emerald-400" : "text-red-400 bg-red-400/10"}>
                    {receivedCh}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
        {errorCount === 0 ? (
          <p className="text-xs text-emerald-400 mt-3 text-center">
            Perfect reception — all bits correct
          </p>
        ) : (
          <p className="text-xs text-orange-400 mt-3 text-center">
            {errorCount} bit error{errorCount > 1 ? "s" : ""} corrupted {sentText.length - receivedText.split("").filter((c, i) => c === sentText[i]).length} character{sentText.length - receivedText.split("").filter((c, i) => c === sentText[i]).length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      <p className="text-xs text-slate-500 text-center">
        Try increasing noise in Step 3 to see more errors here.
      </p>
    </div>
  );
}
