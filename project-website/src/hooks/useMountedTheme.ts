"use client";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";

export function useMountedTheme() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : false;

  return { isDark, mounted, resolvedTheme, setTheme };
}
