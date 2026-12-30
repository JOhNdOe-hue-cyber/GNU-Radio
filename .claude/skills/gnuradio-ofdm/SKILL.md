---
name: gnuradio-ofdm
description: Domain expertise for GNU Radio OFDM communication system. Use when working with OFDM simulations, performance analysis, or debugging flowgraphs in the GNU Radio project.
metadata:
  version: "1.1.0"
  author: balfo
  tags: ["gnu-radio", "ofdm", "sdr", "signal-processing"]
commands:
  - run-sim: Run loopback simulation with GUI
  - analyze: Analyze results from runN folders
  - debug: Guided troubleshooting flow
---

# GNU Radio OFDM Skill

## Quick Reference

```bash
# Run simulation (recommended)
cd "C:\Users\balfo\Projects\GNU Radio\V5.5.1"
.\run_loopback.bat

# Check results
cat runN\performance_report.txt

# Verify output
cat received_message.bin
```

| Command | Purpose |
|---------|---------|
| `/run-sim` | Launch loopback simulation |
| `/analyze` | Parse performance results |
| `/debug` | Troubleshoot issues |

## Key Parameters

| Parameter | Value |
|-----------|-------|
| FFT Length | 64 |
| Cyclic Prefix | 16 |
| Sample Rate | 2 MSps |
| Occupied Carriers | 48 |
| Pilot Positions | -21, -7, 7, 21 |
| Header Mod | BPSK |
| Payload Mod | QPSK |

## Project Locations

- **Simulation:** `C:\Users\balfo\Projects\GNU Radio\V5.5.1`
- **Reference:** `C:\Users\balfo\Projects\senior project` (validated flowgraphs)

## Performance Targets

| Metric | Good | Excellent |
|--------|------|-----------|
| BER @ 10dB | < 10^-3 | < 10^-4 |
| PAPR | < 12 dB | < 10 dB |
| Packet Loss | < 3% | < 1% |

## Signal Flow

See [signal-flow.md](signal-flow.md) for detailed TX/RX/Channel diagrams.

## Troubleshooting

See [troubleshooting.md](troubleshooting.md) for diagnostic checklist.

Or use `/debug` for guided troubleshooting.

## Context7 Integration

When needing up-to-date GNU Radio documentation:

```
Use Context7 MCP to fetch:
- GNU Radio API docs for specific blocks
- OFDM implementation examples
- gr-digital module reference
```

Query examples:
- "GNU Radio ofdm_tx block parameters"
- "GNU Radio channel_model noise_voltage"
- "GNU Radio Schmidl Cox synchronization"

## Environment

- **Required:** radioconda (NOT standard Python)
- **Download:** https://github.com/ryanvolz/radioconda
- **Run via:** batch files or radioconda prompt
