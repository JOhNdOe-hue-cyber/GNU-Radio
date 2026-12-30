---
name: run-sim
description: Run OFDM loopback simulation with GUI visualization
---

# Run OFDM Simulation

Execute the V5.5.1 loopback simulation with performance testing.

## Steps

1. **Launch simulation** via radioconda:
```bash
cd "C:\Users\balfo\Projects\GNU Radio\V5.5.1"
.\run_loopback.bat
```

2. **GUI will open** showing:
   - Constellation sink (I/Q cloud pattern)
   - Waterfall sink (spectrum vs time)
   - Frequency sink (power spectrum)
   - Noise amplitude slider

3. **After 5 seconds**: Flowgraph auto-stops, GUI stays open for examination

4. **IMPORTANT**: Close ONLY the GUI window, keep terminal open for performance tests

5. **Results saved** to latest `runN/` folder:
   - `performance_report.txt` - human-readable summary
   - `ber_vs_snr.png` - error rate plot
   - `papr_distribution.png` - power efficiency plot

## GUI Interpretation

| Plot | What to Look For |
|------|------------------|
| Constellation | Cloud pattern (normal), spreads with noise |
| Waterfall | Horizontal bands, dark at DC and edges |
| Frequency | 48 peaks for occupied subcarriers |

## Quick Noise Test

Adjust "Noise Amplitude" slider during simulation:
- 0.0 = perfect channel
- 0.1 = moderate noise
- 0.5 = challenging conditions
