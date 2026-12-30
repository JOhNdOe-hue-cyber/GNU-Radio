# ThroughputCard Data Structure Fix

## Date
2026-02-04

## Problem
`ThroughputCard.tsx` had a TypeScript interface mismatch with the actual JSON data structure, causing runtime error:
```
Cannot read properties of undefined (reading 'toFixed')
```

## Root Cause
The component was written based on the **plan specification** which suggested a different JSON structure with statistical fields (std, min, max) that don't exist in the actual `aggregated_hardware_data.json` output.

## Solution
Updated `ThroughputCard.tsx` interface to match actual JSON structure from `aggregate_runs_for_website.py`.

### Changes Made

#### 1. Updated Interface (lines 6-23)
**Before:**
```typescript
interface ThroughputData {
  throughput: {
    mean_kbps: number | null;        // ❌ Wrong field name
    std_kbps: number;                 // ❌ Doesn't exist
    min_kbps: number;                 // ❌ Doesn't exist
    max_kbps: number;                 // ❌ Doesn't exist
    spectral_efficiency_bits_per_hz: number | null;  // ❌ Wrong field name
    total_runs: number;               // ❌ Wrong location
  };
  packet_statistics: {               // ❌ Wrong section name
    mean_packets: number | null;     // ❌ Wrong field name
    total_packets_all_runs: number;
    runs: number;                     // ❌ Wrong location
  };
  hardware_settings: { ... };        // ❌ Doesn't exist in JSON
}
```

**After:**
```typescript
interface ThroughputData {
  summary: {
    total_runs: number;
    runs_analyzed: number;
    generated_at: string;
    data_source: string;
  };
  throughput: {
    avg_throughput_bps: number;
    avg_throughput_kbps: number;
    spectral_efficiency: number;
    unit: string;
  };
  packets: {
    total_packets_all_runs: number;
    avg_packets_per_run: number;
  };
}
```

#### 2. Updated Data Access Throughout Component
- `data.throughput.mean_kbps` → `data.throughput.avg_throughput_kbps`
- `data.throughput.spectral_efficiency_bits_per_hz` → `data.throughput.spectral_efficiency`
- `data.packet_statistics` → `data.packets`
- `data.packet_statistics.mean_packets` → `data.packets.avg_packets_per_run`
- `data.throughput.total_runs` → `data.summary.total_runs`

#### 3. Removed Non-Existent Fields
- **Removed lines 79-88:** std/min/max throughput display
- **Removed lines 131-165:** Entire `hardware_settings` section
- **Removed line 105:** Sample rate reference (was in hardware_settings)

#### 4. Simplified Display
**Before:**
```typescript
{data.throughput.mean_kbps.toFixed(2)}{' '}
{data.throughput.std_kbps > 0 && (
  <span>± {data.throughput.std_kbps.toFixed(2)}</span>
)}
<span> kbps</span>
<p>Range: {data.throughput.min_kbps.toFixed(2)} - {data.throughput.max_kbps.toFixed(2)} kbps</p>
```

**After:**
```typescript
{data.throughput.avg_throughput_kbps.toFixed(2)}
<span> kbps</span>
```

## Verification

### Build Test
```bash
npm run build
```
**Result:** ✅ Compiled successfully with no TypeScript errors

### Expected Runtime Display
```
Average Throughput: 165.57 kbps
Spectral Efficiency: 0.0828 bits/s/Hz
Total Packets: 152,738
Avg per Run: 50,913
Data from 5 test runs
```

## Files Modified
- `src/components/ThroughputCard.tsx` (1 file, ~30 lines modified/removed)

## Related Fix
This is the same type of issue as the `MetricsSummary` bug fixed earlier. Both components had TypeScript interfaces that didn't match the actual JSON structure.

## Lesson Learned
Always verify **actual JSON output structure** before writing TypeScript interfaces, rather than relying solely on plan specifications.
