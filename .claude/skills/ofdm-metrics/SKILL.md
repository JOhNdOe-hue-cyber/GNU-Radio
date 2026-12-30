---
name: ofdm-metrics
description: Signal quality metrics reference for OFDM BER, PAPR, SNR, EVM, and CFO calculations. Use when implementing, debugging, or interpreting signal quality metrics, grading thresholds, or the analyze_signal pipeline in the GNU Radio OFDM project.
---

# OFDM Signal Quality Metrics Reference

**Source:** `PlutoSDR_RTLSDR_Main/lib/metrics.py`

## SignalMetrics Dataclass

```python
@dataclass
class SignalMetrics:
    # PAPR
    papr_overall_db: float = 0.0
    papr_mean_db: float = 0.0
    papr_max_db: float = 0.0
    papr_std_db: float = 0.0
    num_symbols: int = 0
    # Signal levels
    peak_magnitude: float = 0.0
    mean_magnitude: float = 0.0
    rms_power: float = 0.0
    clipping_pct: float = 0.0
    # EVM (Optional)
    evm_pct: Optional[float] = None
    evm_db: Optional[float] = None
    # CFO (Optional)
    cfo_hz: Optional[float] = None
    cfo_ppm: Optional[float] = None
    # BER (Optional)
    ber: Optional[float] = None
    bit_errors: Optional[int] = None
    total_bits: Optional[int] = None
    packets_correct: Optional[int] = None
    packets_total: Optional[int] = None
```

## Metric Functions

### PAPR — Peak-to-Average Power Ratio

```python
calculate_papr(signal, symbol_len=80, cp_len=None)
```

**Two calling conventions:**
1. `calculate_papr(signal, symbol_len)` → `(overall_papr_db, per_symbol_papr_array)` (legacy tuple)
2. `calculate_papr(signal, fft_len, cp_len)` → `float` (scalar convenience)

**Algorithm:** `10 * log10(peak_power / avg_power)` per OFDM symbol, vectorized with numpy reshape.

| Grade | Threshold |
|-------|-----------|
| EXCELLENT | < 8 dB |
| GOOD | < 10 dB |
| ACCEPTABLE | < 12 dB |
| HIGH | >= 12 dB |

### EVM — Error Vector Magnitude

```python
calculate_evm(rx_symbols, ideal_symbols, normalize=True) -> (evm_pct, evm_db)
```

**Algorithm:** `RMS(rx - ideal) / RMS(ideal) * 100%`. Normalized to ideal constellation RMS by default. Returns `(0.0, -100.0)` for empty inputs (JSON-safe sentinel instead of -inf).

**Convert:** `evm_db = 20 * log10(evm_pct / 100)`

### CFO — Carrier Frequency Offset

**Method 1: CP Correlation**
```python
estimate_cfo_correlation(signal, fft_len=64, cp_len=16, sample_rate=2e6, max_symbols=100) -> float  # Hz
```
Uses cyclic prefix repetition. Phase angle of averaged CP-end correlation → `cfo_hz = angle * sample_rate / (2π * fft_len)`.

**Method 2: Schmidl & Cox**
```python
estimate_cfo_schmidl_cox(signal, sync_word, fft_len=64, sample_rate=2e6) -> (cfo_hz, correlation_peak)
```
Half-symbol correlation with known sync word. `cfo_hz = angle * sample_rate / (π * fft_len)`.

**PPM conversion:** Assumes 915 MHz carrier. `cfo_ppm = (cfo_hz / 915e6) * 1e6`

### BER — Bit Error Rate

```python
calculate_ber(tx_message, rx_data, packet_len) -> (ber, num_errors, total_bits, packets_correct, packets_total)
```

**Algorithm:** TX padded to `packet_len` bytes with `\x00`. Per-packet XOR → `np.unpackbits` to count bit errors. Returns `1.0` for empty rx_data.

| Grade | Threshold |
|-------|-----------|
| EXCELLENT | < 1e-4 |
| GOOD | < 1e-3 |
| ACCEPTABLE | < 1e-2 |
| POOR | >= 1e-2 |

### SNR — Signal-to-Noise Ratio

```python
calculate_snr_estimate(signal, noise_samples=1000, noise_percentile=5.0) -> float  # dB
```

**Algorithm:** IQR-based noise floor using 5th percentile of power distribution. `signal_power = mean(power) - noise_floor`. Robust against strong signals inflating noise estimate.

`snr_db = 10 * log10(signal_power / noise_power)`

## Comprehensive Analysis

```python
analyze_signal(signal, fft_len=64, cp_len=16, sample_rate=2e6,
               tx_message=None, rx_data=None, packet_len=50) -> SignalMetrics
```

Runs all metrics in sequence:
1. Basic signal levels (peak, mean, RMS, clipping %)
2. PAPR (overall + per-symbol)
3. CFO (CP correlation method, PPM relative to 915 MHz)
4. BER (only if `tx_message` and `rx_data` provided)

Returns fully populated `SignalMetrics` object.

## Grading System

```python
grade_metrics(metrics, thresholds=None) -> {"grades": {...}, "average_score": float, "thresholds": {...}}
```

**Default thresholds** (from `config/default.yaml`):
- `ber_excellent`: 1e-4, `ber_good`: 1e-3
- `papr_excellent`: 8.0 dB, `papr_good`: 10.0 dB
- `min_packets`: 10

**Scoring:** Each metric gets 0-3 points. Average determines letter grade:

| Overall Grade | Average Score |
|---------------|--------------|
| A | >= 2.5 |
| B | >= 2.0 |
| C | >= 1.5 |
| D | >= 1.0 |
| F | < 1.0 |

**Graded metrics:** BER (0-3), PAPR (0-3), Clipping (0-3), Packet count (sufficient/insufficient).
