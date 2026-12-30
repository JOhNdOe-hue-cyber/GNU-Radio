"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRunBrowser } from './RunBrowserContext';

interface ConstellationPoint {
  i: number;
  q: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export default function HardwareConstellation() {
  const { selectedRunId, runData, loadingRun, loadingManifest } = useRunBrowser();

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Zoom and pan state
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  // Hover tooltip state
  const [tooltip, setTooltip] = useState<{ x: number; y: number; i: number; q: number } | null>(null);

  // Fade-in animation refs
  const opacityRef = useRef<number>(1);
  const animFrameRef = useRef<number | null>(null);

  // Canvas dimensions
  const CANVAS_SIZE = 450;

  // Trigger fade-in animation whenever constellation data changes
  const constellation = runData?.constellation ?? null;

  useEffect(() => {
    // Cancel any running animation
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (!constellation || constellation.length === 0) {
      opacityRef.current = 1;
      return;
    }

    opacityRef.current = 0;
    const startTime = performance.now();
    const duration = 400; // ms

    function animate(now: number) {
      const elapsed = now - startTime;
      opacityRef.current = clamp(elapsed / duration, 0, 1);
      if (elapsed < duration) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        opacityRef.current = 1;
        animFrameRef.current = null;
      }
      // Trigger a canvas redraw via a state nudge would cause infinite loops,
      // so we draw directly inside the animation frame instead.
      drawCanvas();
    }

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
    // drawCanvas is defined below; ESLint exhaustive-deps is intentionally
    // satisfied by listing constellation, zoom, panOffset directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [constellation]);

  // Core drawing function — kept stable with useCallback so the animation
  // loop above can call it without stale closures from the effect.
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const points: ConstellationPoint[] = constellation ?? [];
    const width = CANVAS_SIZE;
    const height = CANVAS_SIZE;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // --- Auto-scale based on data extent + 20% margin ---
    let displayExtent = 2.0; // sensible fallback when there are no points
    if (points.length > 0) {
      const iValues = points.map(p => Math.abs(p.i));
      const qValues = points.map(p => Math.abs(p.q));
      const maxExtent = Math.max(...iValues, ...qValues);
      displayExtent = maxExtent > 0 ? maxExtent * 1.2 : 2.0;
    }
    const scale = (width / 2) / displayExtent;

    // Helper: data coords -> canvas coords (with zoom + pan)
    function toCanvas(dataI: number, dataQ: number) {
      const cx = dataI * scale * zoom + width / 2 + panOffset.x;
      const cy = -dataQ * scale * zoom + height / 2 + panOffset.y;
      return { cx, cy };
    }

    // --- Grid lines ---
    ctx.strokeStyle = '#334155'; // slate-700
    ctx.lineWidth = 0.5;
    const gridStep = width / 8;
    for (let g = 1; g < 8; g++) {
      ctx.beginPath();
      ctx.moveTo(g * gridStep, 0);
      ctx.lineTo(g * gridStep, height);
      ctx.moveTo(0, g * gridStep);
      ctx.lineTo(width, g * gridStep);
      ctx.stroke();
    }

    // --- Axes ---
    ctx.strokeStyle = '#475569'; // slate-600
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // --- QPSK reference markers (red) ---
    const qpskPoints: ConstellationPoint[] = [
      { i: 1.414, q: 1.414 },
      { i: -1.414, q: 1.414 },
      { i: -1.414, q: -1.414 },
      { i: 1.414, q: -1.414 },
    ];

    ctx.fillStyle = '#ef4444'; // red-500
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    qpskPoints.forEach(p => {
      const { cx, cy } = toCanvas(p.i, p.q);
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.stroke();
    });

    // --- Data points (blue) with fade-in opacity ---
    ctx.globalAlpha = opacityRef.current;
    ctx.fillStyle = '#60a5fa'; // blue-400
    points.forEach(p => {
      const { cx, cy } = toCanvas(p.i, p.q);
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, 2 * Math.PI);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // --- Axis labels ---
    ctx.fillStyle = '#94a3b8'; // slate-400
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('I', width - 20, height / 2 - 10);
    ctx.textAlign = 'left';
    ctx.fillText('Q', width / 2 + 10, 15);
  // Intentional: drawCanvas captures constellation, zoom, panOffset from
  // the enclosing scope via the useCallback deps list.
  }, [constellation, zoom, panOffset]);

  // Re-draw whenever data or view transform changes
  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  // --- Mouse wheel: zoom centred at cursor ---
  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = CANVAS_SIZE;
    const height = CANVAS_SIZE;

    const newZoom = clamp(zoom * (1 - e.deltaY * 0.001), 0.5, 10);
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;

    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoom);

    setZoom(newZoom);
    setPanOffset({ x: newPanX, y: newPanY });
  }, [zoom, panOffset]);

  // --- Mouse drag: pan ---
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      panX: panOffset.x,
      panY: panOffset.y,
    };
  }, [panOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = CANVAS_SIZE;
    const height = CANVAS_SIZE;

    if (isDragging && dragStart.current) {
      // Pan mode
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setPanOffset({
        x: dragStart.current.panX + dx,
        y: dragStart.current.panY + dy,
      });
      setTooltip(null);
      return;
    }

    // Hover tooltip: find nearest point in canvas space
    const points: ConstellationPoint[] = constellation ?? [];
    if (points.length === 0) {
      setTooltip(null);
      return;
    }

    // Auto-scale (must match drawCanvas)
    const iValues = points.map(p => Math.abs(p.i));
    const qValues = points.map(p => Math.abs(p.q));
    const maxExtent = Math.max(...iValues, ...qValues);
    const displayExtent = maxExtent > 0 ? maxExtent * 1.2 : 2.0;
    const scale = (width / 2) / displayExtent;

    const mouseCanvasX = e.clientX - rect.left;
    const mouseCanvasY = e.clientY - rect.top;

    let bestDist = Infinity;
    let bestPoint: ConstellationPoint | null = null;
    let bestCx = 0;
    let bestCy = 0;

    for (const p of points) {
      const cx = p.i * scale * zoom + width / 2 + panOffset.x;
      const cy = -p.q * scale * zoom + height / 2 + panOffset.y;
      const dist = Math.hypot(cx - mouseCanvasX, cy - mouseCanvasY);
      if (dist < bestDist) {
        bestDist = dist;
        bestPoint = p;
        bestCx = cx;
        bestCy = cy;
      }
    }

    if (bestPoint !== null && bestDist <= 15) {
      setTooltip({ x: bestCx, y: bestCy, i: bestPoint.i, q: bestPoint.q });
    } else {
      setTooltip(null);
    }
  }, [isDragging, constellation, zoom, panOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
    setTooltip(null);
  }, []);

  // --- Double-click: reset zoom and pan ---
  const handleDoubleClick = useCallback(() => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
    setTooltip(null);
  }, []);

  // --- Cursor style ---
  const cursorStyle: React.CSSProperties['cursor'] = isDragging
    ? 'grabbing'
    : 'crosshair';

  // --- Loading state ---
  if (loadingRun || loadingManifest) {
    return (
      <div className="animate-pulse bg-slate-200 dark:bg-slate-800 h-96 rounded-xl transition-colors" />
    );
  }

  // --- No data state ---
  if (!constellation || constellation.length === 0) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800">
        <p className="text-yellow-600 dark:text-yellow-400">
          No constellation data available for{' '}
          {selectedRunId ? `run ${selectedRunId}` : 'the selected run'}.
        </p>
      </div>
    );
  }

  const numPoints = constellation.length;

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Canvas wrapper — position:relative to anchor the tooltip */}
      <div className="flex justify-center items-center mb-4">
        <div className="relative" style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="rounded-lg border border-slate-700 block"
            style={{ cursor: cursorStyle }}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            onDoubleClick={handleDoubleClick}
          />

          {/* Hover tooltip */}
          {tooltip !== null && (
            <div
              className="absolute bg-slate-900 text-white text-xs px-2 py-1 rounded pointer-events-none border border-slate-600 z-10"
              style={{
                left: tooltip.x + 12,
                top: tooltip.y - 28,
                // Keep tooltip inside canvas bounds
                transform:
                  tooltip.x > CANVAS_SIZE - 90 ? 'translateX(-100%)' : undefined,
              }}
            >
              <div>I: {tooltip.i.toFixed(3)}</div>
              <div>Q: {tooltip.q.toFixed(3)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
          <span className="text-slate-600 dark:text-slate-400">Received Symbols</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="text-slate-600 dark:text-slate-400">QPSK Reference</span>
        </div>
      </div>

      {/* Footer */}
      <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-3">
        {selectedRunId ?? 'No run selected'} &mdash; {numPoints} symbols
      </p>
      <p className="text-center text-xs text-slate-500 dark:text-slate-600 mt-1">
        Scroll to zoom &middot; Drag to pan &middot; Double-click to reset
      </p>
    </div>
  );
}
