# OFDM Troubleshooting Guide

## Diagnostic Checklist

### 1. Environment Issues

**Symptom:** `No module named gnuradio`
```bash
# Fix: Use radioconda prompt or batch files
# Download: https://github.com/ryanvolz/radioconda
```

**Symptom:** Import errors for gr-digital, gr-fft
```bash
# These are bundled with radioconda
# If missing, reinstall radioconda
```

### 2. Synchronization Failures

**Symptom:** No output or random garbage

**Check:**
1. sync_word1 and sync_word2 match between TX and RX
2. Schmidl & Cox threshold not too high
3. Noise level not excessive (start with noise_voltage=0)

**Reference Implementation:**
```bash
# Compare against validated flowgraphs
cat "C:/Users/balfo/Projects/senior project/Balfour_Senior_Project_TX.grc"
cat "C:/Users/balfo/Projects/senior project/Balfour_Senior_Project_RX.grc"
```

### 3. Parameter Mismatch

**Symptom:** Partial decoding, frame errors

**Verify identical settings:**
- FFT length (both must be 64)
- Cyclic prefix (both must be 16)
- Occupied carriers (both must use same indices)
- Pilot carriers (both must use -21, -7, 7, 21)
- Modulation (header BPSK, payload QPSK)

### 4. Timing Issues

**Symptom:** V5.5 separate TX/RX fails but V5.5.1 loopback works

**Cause:** File boundaries break synchronization

**Fix:** Use V5.5.1 loopback for reliable testing

### 5. Channel Effects

**Symptom:** Works at low noise, fails at high noise

**Expected behavior:**
- SNR 0-5 dB: High BER, possibly no lock
- SNR 5-15 dB: Improving BER
- SNR > 15 dB: BER < 10^-3

**Test:**
```bash
# Run with varying noise levels
# Edit ofdm_loopback_simulation.py:
# self.noise_voltage = 0.0  # Perfect channel
# self.noise_voltage = 0.1  # Moderate noise
# self.noise_voltage = 0.5  # High noise
```

## GUI Plot Interpretation

### Constellation Sink
- **Cloud pattern:** Normal for OFDM (48 subcarriers combined)
- **Discrete clusters:** Only visible INSIDE OFDM blocks
- **Spreading:** Indicates noise, not modulation failure

### Waterfall Sink
- **Expected:** Horizontal band pattern
- **Dark DC center:** Correct (null subcarrier)
- **Dark edges:** Correct (guard bands)
- **Vertical streaks:** Steady signal (good)
- **Random noise pattern:** No sync achieved

### Frequency Sink
- **48 peaks:** Occupied subcarriers
- **Gaps at edges:** Guard bands
- **Gap at center:** DC null

## Common Fixes

### Fix 1: Reset to Known Good State
```bash
cd "C:/Users/balfo/Projects/GNU Radio/V5.5.1"
git checkout -- ofdm_loopback_simulation.py
./run_loopback.bat
```

### Fix 2: Compare Against Reference
```python
# Extract sync words from senior project and compare
# In Python:
import numpy as np
# Check if sync_word1, sync_word2 match reference
```

### Fix 3: Isolate Problem
1. Set noise_voltage = 0
2. Set freq_offset = 0
3. Remove multipath (single tap)
4. If works, add back one effect at a time

### Fix 4: Check File Paths
```bash
# Verify input exists
cat "C:/Users/balfo/Projects/GNU Radio/V5.5.1/message.txt"

# Verify output created
ls -la "C:/Users/balfo/Projects/GNU Radio/V5.5.1/received_message.bin"
```

## Performance Issues

### Low BER Even at High SNR
- Check CRC32 enabled (drops bad packets)
- Verify channel estimation working
- Check pilot carrier positions

### High PAPR (>12 dB)
- Normal for OFDM systems
- Consider PAPR reduction techniques if needed for hardware

### Inconsistent Results Between Runs
- Check random seed if using random data
- Verify file positions reset between runs
- Use "Repeat: Yes" on file source
