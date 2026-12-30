# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project Overview

**GNU Radio OFDM Communication System** — A senior engineering project demonstrating wireless data transmission using OFDM modulation with software-defined radio (SDR).

## Environment Setup

- **GNU Radio 3.10.12.0** via [radioconda](https://github.com/ryanvolz/radioconda)
- **Python environment:** radioconda prompt (includes PyQt5, NumPy, SciPy)
- **Platform:** Windows 10/11
- **No pip/conda install** — all dependencies come pre-installed with radioconda

```bash
# Open radioconda prompt, then:
cd V5.5.1
run_loopback.bat    # 5-second loopback simulation with GUI
```

## Project Structure

| Folder | Description |
|--------|-------------|
| `V5.5.1/` | **Recommended** — Combined TX/RX loopback simulation |
| `V5.5.1_Share/` | Shareable version for distribution |
| `V6_Hardware_Simple/` | Hardware SDR implementation (PlutoSDR TX, RTL-SDR RX) |
| `Main_GNURadio_Flows/` | Reference implementations and examples |
| `senior project/` | Faculty-validated reference flowgraphs |
| `_Archive/` | Earlier development iterations |

## OFDM Parameters

| Parameter | Value |
|-----------|-------|
| FFT Length | 64 |
| Cyclic Prefix | 16 samples |
| Sample Rate | 2 MSps |
| Occupied Carriers | 48 |
| Pilot Carriers | 4 (-21, -7, 7, 21) |
| Header Modulation | BPSK |
| Payload Modulation | QPSK |

## Signal Flow

```
TX: message.txt → Stream to Tagged Stream → OFDM TX → Channel Model
                                                          ↓
RX: File Sink ← CRC Check ← OFDM RX ← Schmidl & Cox Sync ←
```

## Performance Targets

- BER < 10⁻³ at SNR > 10 dB
- PAPR: 8-12 dB (typical for 64-subcarrier OFDM)

Output files per simulation: `received_message.bin`, `ber_vs_snr.png`, `papr_distribution.png`, `performance_report.txt`

## Skills Reference

This project has specialized skills in `.claude/skills/`:

| Skill | Purpose |
|-------|---------|
| `gnuradio-ofdm` (v2.0.0) | Domain expertise for OFDM TX/RX, PlutoSDR, RTL-SDR, channel modeling |
| `ofdm-metrics` | Signal quality metrics: BER, PAPR, SNR, EVM, CFO calculations and grading |
| `pyqt5-dashboard` | Dashboard V7 architecture, widget catalog, modification recipes |
| `python-performance-optimization` | Profiling and optimizing Python code |

## Agent Dispatch

| Task Type | Agent | Notes |
|-----------|-------|-------|
| Python code changes | `python-pro` | General Python implementation |
| Signal processing logic | `python-pro` | Use with `gnuradio-ofdm` skill context |
| Dashboard UI work | `python-pro` | Use with `pyqt5-dashboard` skill context |
| Performance profiling | `python-pro` | Use with `python-performance-optimization` skill |
| Bug investigation | `debugger` | Any error or unexpected behavior |
| Codebase exploration | `Explore` | File discovery, "where is X?" |

## Key Conventions

- All GNU Radio Python files are generated from `.grc` flowgraphs — edit the `.grc` file, not the `.py` directly
- Use `gr.sizeof_gr_complex` for complex sample sizes, not hardcoded values
- Channel model parameters (noise voltage, frequency offset) are set in the flowgraph, not in Python
- Dashboard uses PyQt5 with QTimer-based refresh (not threading) for GUI updates
