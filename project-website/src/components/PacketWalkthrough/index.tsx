"use client";

import React, { Suspense, lazy } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WalkthroughProvider, useWalkthrough, STAGE_LABELS, STAGE_DESCRIPTIONS, TOTAL_STAGES } from "./PacketWalkthroughContext";
import StageNavigation from "./StageNavigation";

// Lazy-load stage panels (they import canvas functions)
const StageEncode = lazy(() => import("./stages/StageEncode"));
const StageModulate = lazy(() => import("./stages/StageModulate"));
const StageTransmit = lazy(() => import("./stages/StageTransmit"));
const StageReceive = lazy(() => import("./stages/StageReceive"));
const StageDecode = lazy(() => import("./stages/StageDecode"));

import Scene3D from "./Scene3D";

const STAGE_COLORS = [
  "text-blue-400",
  "text-purple-400",
  "text-orange-400",
  "text-emerald-400",
  "text-violet-400",
] as const;

const STAGES = [StageEncode, StageModulate, StageTransmit, StageReceive, StageDecode];

// ─── Inner layout (has access to context) ─────────────────────────────────────

function WalkthroughInner() {
  const { stage } = useWalkthrough();
  const StageComponent = STAGES[stage];

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/60">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex-shrink-0">
            Stage {stage + 1}/{TOTAL_STAGES}
          </span>
          <span className="text-slate-700 hidden sm:block">—</span>
          <span className={`text-sm font-bold hidden sm:block ${STAGE_COLORS[stage]}`}>
            {STAGE_LABELS[stage]}
          </span>
          <span className="text-xs text-slate-500 hidden md:block truncate">
            · {STAGE_DESCRIPTIONS[stage]}
          </span>
        </div>
        <StageNavigation />
      </div>

      {/* Split layout */}
      <div className="flex flex-col lg:flex-row">
        {/* Left: 3D scene */}
        <div className="lg:w-[50%] h-80 sm:h-96 lg:h-[560px] bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800 flex-shrink-0">
          <Scene3D />
        </div>

        {/* Right: Stage panel */}
        <div className="lg:w-[50%] overflow-y-auto max-h-[560px] lg:max-h-[560px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              className="p-4 sm:p-5"
            >
              <Suspense
                fallback={
                  <div className="flex items-center justify-center h-40 text-slate-500 text-sm animate-pulse">
                    Loading stage…
                  </div>
                }
              >
                <StageComponent />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer hint */}
      <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
        <p className="text-xs text-slate-600">
          {stage < TOTAL_STAGES - 1
            ? `Next: ${STAGE_LABELS[stage + 1]} →`
            : "You've reached the end of the pipeline."}
        </p>
        <p className="text-xs text-slate-700 font-mono hidden sm:block">
          OFDM · FFT-64 · QPSK · CP-16
        </p>
      </div>
    </div>
  );
}

// ─── Public export ─────────────────────────────────────────────────────────────

export default function PacketWalkthrough() {
  return (
    <WalkthroughProvider>
      <WalkthroughInner />
    </WalkthroughProvider>
  );
}
