---
name: gnuradio:analyze
description: Analyze OFDM simulation results from a specific run folder
argument-hint: <run-folder>
allowed-tools:
  - Read
  - Glob
---

# Analyze GNU Radio OFDM Results

Analyze performance metrics from a simulation run.

## Arguments

`$ARGUMENTS` = run folder name (e.g., "run4") or number (e.g., "4")

## Process

1. **Locate results folder**
   ```
   C:\Users\balfo\Projects\GNU Radio\V5.5.1\runN\
   ```

2. **Read BER results**
   - File: `ber_vs_snr_results.json`
   - Check: SNR range tested (0-30 dB typical)
   - Check: BER values at each SNR level
   - Grade:
     - **A (Excellent)**: Zero errors across all SNR levels
     - **B (Good)**: BER < 10^-3 at SNR > 10 dB
     - **C (Acceptable)**: BER < 10^-2 at SNR > 5 dB
     - **F (Poor)**: High errors even at high SNR

3. **Read PAPR results**
   - File: `papr_results.json`
   - Check: `papr_mean_db` (typical 8-10 dB)
   - Check: `papr_max_db` (should be < 15 dB)
   - Grade:
     - **Good**: Mean < 10 dB
     - **Acceptable**: Mean 10-12 dB
     - **Poor**: Mean > 12 dB

4. **Read performance report**
   - File: `performance_report.txt`
   - Extract key findings and grades

5. **Generate summary**
   - Overall system grade
   - Specific recommendations if issues found
   - Comparison to expected OFDM performance

## Thresholds Reference

| Metric | Excellent | Good | Acceptable | Poor |
|--------|-----------|------|------------|------|
| BER @ 10dB SNR | 0 | < 10^-3 | < 10^-2 | > 10^-2 |
| Packet Loss | 0% | < 2% | < 5% | > 5% |
| PAPR Mean | < 9 dB | < 10 dB | < 12 dB | > 12 dB |
