---
name: gnuradio:run-sim
description: Run OFDM loopback simulation with GUI visualization
allowed-tools:
  - Bash
  - Read
---

# Run GNU Radio OFDM Simulation

Execute the loopback simulation with interactive GUI.

## Process

1. **Navigate and launch**
   ```bash
   cd "C:\Users\balfo\Projects\GNU Radio\V5.5.1" && run_loopback.bat
   ```

2. **Instruct user:**
   - GUI will open with real-time plots
   - Adjust **Noise Amplitude** slider (0 = perfect, higher = more noise)
   - Adjust **Frequency Offset** slider if testing oscillator mismatch
   - Examine plots:
     - **Constellation**: Should show cloud pattern (normal for OFDM)
     - **Waterfall**: Look for 48 subcarrier bands
     - **Spectrum**: Check for proper spectral shape
   - After 5 seconds, flowgraph auto-stops
   - **Close ONLY the GUI window** (keep terminal open!)

3. **Wait for performance tests** (runs automatically after GUI closes)

4. **Report results:**
   - Read the run folder number from output
   - Check `runN/performance_report.txt` for grades
   - Summarize BER and PAPR metrics

## Expected Output

- `runN/received_message.bin` - Decoded message
- `runN/ber_vs_snr.png` - Error rate plot
- `runN/papr_distribution.png` - Power efficiency plot
- `runN/performance_report.txt` - Analysis with grades
