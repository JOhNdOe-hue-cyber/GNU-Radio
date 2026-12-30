---
name: gnuradio:debug
description: Debug GNU Radio OFDM issues using senior project reference and web docs
argument-hint: <issue-description>
allowed-tools:
  - Read
  - Glob
  - Grep
  - WebFetch
  - WebSearch
---

# Debug GNU Radio OFDM Issues

Diagnose and fix problems in the OFDM simulation.

## Arguments

`$ARGUMENTS` = description of the issue (e.g., "no output", "garbled data", "sync failures")

## Reference Hierarchy

1. **Senior Project (Primary)**: `C:\Users\balfo\Projects\senior project`
   - `Balfour_Senior_Project_TX.grc` - Validated TX flowgraph
   - `Balfour_Senior_Project_RX.grc` - Validated RX flowgraph

2. **GNU Radio Wiki**: https://wiki.gnuradio.org/
   - OFDM block documentation
   - Synchronization guides

3. **Analog Devices**: https://wiki.analog.com/university/tools/pluto
   - PlutoSDR hardware docs (if using hardware)

## Diagnostic Process

### Step 1: Categorize Issue

| Symptom | Likely Cause | Check First |
|---------|--------------|-------------|
| No output file | Environment/path | radioconda active? |
| Empty output | TX not running | message.txt exists? |
| Garbled output | Parameter mismatch | FFT, CP, carriers match? |
| Partial decode | Sync threshold | Schmidl & Cox params |
| High BER | Channel/noise | Reduce noise amplitude |
| No GUI | PyQt5 issue | Run via batch file |

### Step 2: Parameter Verification

Compare V5.5.1 parameters against senior project:

```
FFT Length:     64  (must match TX/RX)
Cyclic Prefix:  16  (must match TX/RX)
Occupied:       48  (subcarrier indices)
Pilots:         4   (positions: -21, -7, 7, 21)
Header Mod:     BPSK
Payload Mod:    QPSK
Sync Words:     Must match TX/RX exactly
```

### Step 3: Reference Comparison

1. Read senior project .grc files
2. Extract OFDM block parameters
3. Compare against current implementation
4. Identify discrepancies

### Step 4: Search Web Resources

If local reference doesn't solve:
1. Search GNU Radio wiki for specific block/error
2. Check Analog Devices docs for hardware issues
3. Search GNU Radio mailing list archives

### Step 5: Suggest Fix

Based on findings:
1. Provide specific parameter changes
2. Show code snippets if needed
3. Recommend test to verify fix

## Common Fixes

### "No module named gnuradio"
```bash
# Use radioconda prompt or batch files
run_loopback.bat
```

### Sync Failures
- Check sync_word1 and sync_word2 match between TX/RX
- Verify pilot carrier positions
- Compare against senior project sync words

### Garbled Output
- Set freq_offset = 0 to eliminate frequency errors
- Reduce noise_voltage to 0 for perfect channel
- Verify packet_length matches (32 bytes)

### No Packets Received
- Check OFDM symbol timing (80 samples expected)
- Verify tag propagation (packet_len tag must reach RX)
- Compare throttle rate (should be 2 MSps)
