export interface ChartColors {
  gridColor: string;
  axisColor: string;
  tooltipBg: string;
  tooltipBorder: string;
  textColor: string;
}

export const OVERLAY_PAPR_COLORS = [
  "#60a5fa", "#93c5fd", "#3b82f6", "#1d4ed8",
  "#a78bfa", "#7c3aed", "#38bdf8", "#0284c7",
  "#67e8f9", "#0891b2",
];

export const OVERLAY_SNR_COLORS = [
  "#4ade80", "#86efac", "#16a34a", "#15803d",
  "#a3e635", "#65a30d", "#34d399", "#059669",
  "#6ee7b7", "#047857",
];

export function getChartColors(isDark: boolean): ChartColors {
  return {
    gridColor: isDark ? "#334155" : "#e2e8f0",
    axisColor: isDark ? "#94a3b8" : "#64748b",
    tooltipBg: isDark ? "#0f172a" : "#fff",
    tooltipBorder: isDark ? "#1e293b" : "#e2e8f0",
    textColor: isDark ? "#e5e7eb" : "#1f2937",
  };
}
