"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GlossaryTermProps {
  term: string;
  definition: string;
}

export default function GlossaryTerm({ term, definition }: GlossaryTermProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span 
      className="relative inline-block cursor-help text-blue-600 dark:text-blue-400 border-b border-dashed border-blue-400"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {term}
      <AnimatePresence>
        {isHovered && (
          <motion.span
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 text-white text-sm rounded-lg shadow-xl z-50 text-center pointer-events-none"
          >
            {definition}
            <span className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-800"></span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
