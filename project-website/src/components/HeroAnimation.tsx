"use client";

import React, { useEffect, useRef } from 'react';

export default function HeroAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle grid
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.05)'; // slate-500 very faint
      ctx.lineWidth = 1;
      const gridSize = 40;
      
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Draw animated waves (representing OFDM subcarriers)
      const numWaves = 5;
      const timeMs = time * 0.001;

      for (let i = 0; i < numWaves; i++) {
        ctx.beginPath();
        const amplitude = 50 + i * 20;
        const frequency = 0.002 + i * 0.001;
        const phaseOffset = i * Math.PI / 4 + timeMs * (0.5 + i * 0.2);
        
        // Base Y position (vertically centered)
        const baseY = height / 2;

        for (let x = 0; x < width; x += 5) {
          const y = baseY + Math.sin(x * frequency + phaseOffset) * amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        // Faint blue/emerald tech colors
        const opacity = 0.08 - (i * 0.01);
        ctx.strokeStyle = i % 2 === 0 ? `rgba(59, 130, 246, ${opacity})` : `rgba(16, 185, 129, ${opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none opacity-50 dark:opacity-100">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
    </div>
  );
}
