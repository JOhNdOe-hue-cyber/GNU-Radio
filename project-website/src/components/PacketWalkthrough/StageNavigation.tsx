"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useWalkthrough, TOTAL_STAGES, STAGE_LABELS } from "./PacketWalkthroughContext";

export default function StageNavigation() {
  const { stage, nextStage, prevStage, setStage } = useWalkthrough();

  return (
    <div className="flex items-center gap-3">
      {/* Previous button */}
      <button
        onClick={prevStage}
        disabled={stage === 0}
        className={`p-1.5 rounded-lg border transition-all ${
          stage === 0
            ? "border-slate-700 text-slate-700 cursor-not-allowed"
            : "border-slate-600 text-slate-300 hover:border-slate-400 hover:text-white hover:bg-slate-800 active:scale-95"
        }`}
        aria-label="Previous stage"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Dot indicators */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: TOTAL_STAGES }, (_, i) => (
          <button
            key={i}
            onClick={() => setStage(i)}
            title={STAGE_LABELS[i]}
            className={`rounded-full transition-all duration-200 ${
              i === stage
                ? "bg-blue-500 w-5 h-2.5"
                : "bg-slate-600 hover:bg-slate-400 w-2.5 h-2.5"
            }`}
            aria-label={`Go to stage ${i + 1}: ${STAGE_LABELS[i]}`}
          />
        ))}
      </div>

      {/* Next button */}
      <button
        onClick={nextStage}
        disabled={stage === TOTAL_STAGES - 1}
        className={`p-1.5 rounded-lg border transition-all ${
          stage === TOTAL_STAGES - 1
            ? "border-slate-700 text-slate-700 cursor-not-allowed"
            : "border-slate-600 text-slate-300 hover:border-slate-400 hover:text-white hover:bg-slate-800 active:scale-95"
        }`}
        aria-label="Next stage"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
