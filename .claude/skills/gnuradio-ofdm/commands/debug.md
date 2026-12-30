---
name: debug
description: Debug GNU Radio OFDM issues using senior project reference and web docs
---

# OFDM Debugging Guide

Systematic troubleshooting for GNU Radio OFDM issues.

## Step 1: Identify Symptom

Ask user which symptom they're experiencing:
1. No output file created
2. Garbled/random output
3. Partial decoding (some packets lost)
4. Poor BER even at high SNR
5. GUI not opening
6. Import errors

## Step 2: Environment Check

```bash
# Verify radioconda active
python -c "from gnuradio import gr; print(gr.version())"

# Should output: 3.10.x.x
```

If fails: User needs to run from radioconda prompt or use batch files.

## Step 3: Reference Comparison

**Always compare against validated senior project flowgraphs:**

```
Reference location: C:\Users\balfo\Projects\senior project
- Balfour_Senior_Project_TX.grc (validated TX)
- Balfour_Senior_Project_RX.grc (validated RX)
```

Key parameters to verify match:
- FFT length: 64
- Cyclic prefix: 16
- Occupied carriers: 48 (indices must match)
- Pilot carriers: -21, -7, 7, 21
- sync_word1, sync_word2 values

## Step 4: Isolation Test

Guide user through isolation:
1. Set `noise_voltage = 0` (perfect channel)
2. Set `freq_offset = 0` (no frequency error)
3. Set multipath taps to `[1.0]` (no fading)
4. Run simulation

If works: Add effects back one at a time to find breaking point.
If fails: Parameter mismatch or sync word issue.

## Step 5: Web Search (if needed)

Use Context7 MCP or web search for:
- GNU Radio block documentation
- Known issues with specific GR version
- OFDM synchronization algorithms

```
Search: "GNU Radio 3.10 ofdm_rx sync failure"
Search: "Schmidl Cox correlation threshold"
```

## Common Fixes

### No Output
1. Check `message.txt` exists
2. Increase simulation duration
3. Verify file sink path is writable

### Sync Failures
1. Compare sync_word values with senior project
2. Lower Schmidl & Cox threshold
3. Check sample rate matches (2 MSps)

### Import Errors
1. Reinstall radioconda
2. Check PATH doesn't have conflicting Python

## Escalation

If debugging fails:
1. Reset to known good: `git checkout -- ofdm_loopback_simulation.py`
2. Run V5.5.1 loopback (most stable)
3. Compare byte-by-byte with senior project .grc files
