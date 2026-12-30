"use client";
import 'katex/dist/katex.min.css';
import katex from 'katex';
import { useEffect, useRef } from 'react';

interface MathEquationProps {
  equation: string;
  block?: boolean;
}

export default function MathEquation({ equation, block = false }: MathEquationProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(equation, containerRef.current, {
        throwOnError: false,
        displayMode: block,
      });
    }
  }, [equation, block]);

  return (
    <span 
      ref={containerRef}
      className={`${block ? "block my-4 text-center overflow-x-auto" : "inline-block"} text-slate-800 dark:text-slate-200`}
    />
  );
}