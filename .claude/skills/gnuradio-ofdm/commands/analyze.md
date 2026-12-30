---
name: analyze
description: Analyze OFDM simulation results from a specific run folder
args: "[run_number] - Optional run number (defaults to latest)"
---

# Analyze OFDM Results

Parse and summarize performance data from simulation runs.

## Usage

When user invokes `/analyze` or `/analyze 3`:

1. **Find the run folder**:
```bash
# List available runs
ls "C:\Users\balfo\Projects\GNU Radio\V5.5.1" | findstr "run"
```

2. **Read performance report**:
```bash
cat "C:\Users\balfo\Projects\GNU Radio\V5.5.1\runN\performance_report.txt"
```

3. **Parse JSON data** for detailed analysis:
   - `ber_vs_snr_results.json` - BER at each SNR level
   - `papr_results.json` - PAPR statistics

## Grading Criteria

| Grade | BER @ 10dB SNR | PAPR | Packet Loss |
|-------|----------------|------|-------------|
| A | < 10^-4 | < 10 dB | < 1% |
| B | < 10^-3 | < 12 dB | < 3% |
| C | < 10^-2 | < 15 dB | < 5% |
| F | > 10^-2 | > 15 dB | > 5% |

## Output Format

Provide a summary like:
```
## Run Analysis: run5

**BER Performance:** A (1.2e-4 @ 10dB SNR)
**PAPR:** B (11.3 dB average)
**Overall:** Good performance, suitable for deployment

Key observations:
- Waterfall theory curve matched
- No sync failures detected
- Channel estimation stable
```

## Compare Runs

If multiple runs exist, offer to compare:
- BER improvement/degradation
- Parameter changes between runs
- Identify best-performing configuration
