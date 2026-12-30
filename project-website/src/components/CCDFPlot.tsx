"use client";

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
  Legend,
} from 'recharts';

// Pr(PAPR > P0) = 1 - (1 - exp(-P0_linear))^N
function ccdfPoint(papr0_db: number, N: number): number {
  const p0 = Math.pow(10, papr0_db / 10);
  return Math.max(1 - Math.pow(1 - Math.exp(-p0), N), 1e-5);
}

interface CCDFPoint {
  papr: number;
  n32: number;
  n64: number;
  n128: number;
}

function generateData(): CCDFPoint[] {
  const data: CCDFPoint[] = [];
  for (let papr0_db = 0; papr0_db <= 14; papr0_db += 0.5) {
    data.push({
      papr: parseFloat(papr0_db.toFixed(1)),
      n32:  ccdfPoint(papr0_db, 32),
      n64:  ccdfPoint(papr0_db, 64),
      n128: ccdfPoint(papr0_db, 128),
    });
  }
  return data;
}

const data = generateData();

export default function CCDFPlot() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  const gridColor   = isDark ? '#334155' : '#e2e8f0';
  const axisColor   = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg   = isDark ? '#0f172a' : '#fff';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors" style={{ height: 420 }}>
      <h3 className="text-xl font-bold mb-1 text-center text-slate-800 dark:text-slate-100">
        PAPR CCDF
      </h3>
      <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-3">
        Complementary Cumulative Distribution Function — N = 32, 64, 128 subcarriers
      </p>

      <div style={{ height: 310 }} className="w-full">
        <ResponsiveContainer initialDimension={{ width: 600, height: 300 }} width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 30, left: 24, bottom: 28 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />

            <XAxis
              dataKey="papr"
              stroke={axisColor}
              tick={{ fontSize: 11, fill: axisColor }}
              tickLine={false}
              axisLine={false}
            >
              <Label
                value="PAPR Threshold (dB)"
                offset={-14}
                position="insideBottom"
                fill={axisColor}
                fontSize={12}
              />
            </XAxis>

            <YAxis
              scale="log"
              domain={[1e-5, 1]}
              stroke={axisColor}
              tick={{ fontSize: 11, fill: axisColor }}
              tickLine={false}
              axisLine={false}
              ticks={[1, 0.1, 0.01, 0.001, 0.0001, 0.00001]}
              tickFormatter={(v: number) => v.toExponential(0)}
            >
              <Label
                value="Pr(PAPR > PAPR₀)"
                angle={-90}
                position="insideLeft"
                fill={axisColor}
                fontSize={12}
                style={{ textAnchor: 'middle' }}
              />
            </YAxis>

            <Tooltip
              contentStyle={{
                backgroundColor: tooltipBg,
                border: `1px solid ${tooltipBorder}`,
                borderRadius: 8,
                color: axisColor,
                fontSize: 12,
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any, name: any) => [
                typeof value === 'number' ? value.toExponential(2) : 'N/A',
                name ?? '',
              ]}
              labelFormatter={(label) => `PAPR > ${label} dB`}
            />

            <Legend
              verticalAlign="top"
              height={32}
              wrapperStyle={{ fontSize: 12 }}
            />

            <Line
              type="monotone"
              dataKey="n32"
              stroke="#10b981"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
              name="N=32"
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="n64"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={false}
              name="N=64"
              activeDot={{ r: 5, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="n128"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="3 3"
              dot={false}
              name="N=128"
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-center text-[10px] text-slate-400 dark:text-slate-500 mt-1 italic">
        Theoretical CCDF: Pr(PAPR &gt; P₀) = 1 − (1 − e<sup>−P₀</sup>)<sup>N</sup>
      </p>
    </div>
  );
}
