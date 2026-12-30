"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { useWalkthrough } from "../PacketWalkthroughContext";
import { textToBits, bitsToQpskSymbols } from "../canvas/ofdmMath";
import { drawBitGrid } from "../canvas/drawBitGrid";
import { drawConstellation } from "../canvas/drawConstellation";

// Walkthrough container is always dark (bg-slate-950)
const isDark = true;

export default function StageEncode() {
  const { inputText, setInputText } = useWalkthrough();

  const bitGridRef = useRef<HTMLCanvasElement>(null);
  const constellationRef = useRef<HTMLCanvasElement>(null);

  const bits = textToBits(inputText);
  const symbols = bitsToQpskSymbols(bits);

  const redrawBitGrid = useCallback(() => {
    const canvas = bitGridRef.current;
    if (!canvas) return;
    drawBitGrid(canvas, { bits, text: inputText, isDark });
  }, [bits, inputText]);

  const redrawConstellation = useCallback(() => {
    const canvas = constellationRef.current;
    if (!canvas) return;
    drawConstellation(canvas, {
      symbols,
      isDark,
      showDecisionBoundaries: false,
      showLabels: true,
    });
  }, [symbols]);

  useEffect(() => { redrawBitGrid(); }, [redrawBitGrid]);
  useEffect(() => { redrawConstellation(); }, [redrawConstellation]);

  return (
    <div className="space-y-4">
      {/* Teaching text */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
        <p className="text-sm text-blue-200 leading-relaxed">
          <span className="font-bold text-blue-300">Step 1 — Encode.</span>{" "}
          Each character becomes 8 bits (ASCII). Every <span className="font-mono font-bold text-yellow-300">2 bits</span> map
          to one of 4 constellation points — that&rsquo;s QPSK. So &ldquo;Hello&rdquo; (5 chars × 8 bits) becomes 20 symbols.
        </p>
      </div>

      {/* Text input */}
      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          Input text (max 20 chars)
        </label>
        <input
          type="text"
          maxLength={20}
          value={inputText}
          onChange={(e) => setInputText(e.target.value || "H")}
          className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50"
          placeholder="Type up to 20 characters…"
        />
        <p className="text-xs text-slate-500 mt-1">
          {bits.length} bits → {symbols.length} QPSK symbols
        </p>
      </div>

      {/* Bit grid */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-2">
          Bit stream
          <span className="text-yellow-500 font-normal normal-case">
            (yellow pairs = 1 QPSK symbol each)
          </span>
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-700">
          <canvas ref={bitGridRef} className="block" />
        </div>
      </div>

      {/* Constellation */}
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
          QPSK constellation (ideal, no noise)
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
        <p className="text-xs text-slate-500 text-center mt-1.5">
          4 quadrants, 4 bit patterns — each point encodes 2 bits
        </p>
      </div>
    </div>
  );
}
