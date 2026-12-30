# GNU Radio OFDM Communication System

**ENGT 434/435W Senior Design Project** — *SDR-Based Platform for Wireless Channel Models Performance Analysis*.

An end-to-end wireless communication testbed demonstrating Orthogonal Frequency Division Multiplexing (OFDM) data transmission and channel performance analysis using software-defined radio (SDR).

## Overview

This repository is the workspace hub for the GNU Radio OFDM system and its Next.js visualization dashboard. The full system implements an end-to-end OFDM transmitter and receiver chain featuring:

- **Modulation:** BPSK, QPSK, 8PSK, and 16QAM
- **Synchronization:** Schmidl & Cox timing and frequency synchronization with 4 pilot carriers
- **Channel modeling:** AWGN and multipath fading
- **Performance analysis:** BER, PAPR, SNR, and EVM metrics
- **Interfaces:** Real-time 7-tab PyQt5 SDR dashboard and Next.js results website
- **Deployment:** Single-machine loopback and two-laptop distributed TX/RX operation

## Repository Contents

| Path | Description |
| --- | --- |
| `project-website/` | Next.js dashboard for visualizing simulation and hardware test runs |
| `.claude/` | Project-specific agent commands and GNU Radio/OFDM skills |
| `CLAUDE.md` | Development conventions and environment notes |
| `README.md` | Project overview and reference |

> Large local-only folders (`archive/`, `references/`) and companion repositories (`PlutoSDR_RTLSDR_Main/`, `project-website-v2/`) are intentionally excluded via `.gitignore`.

## Related Repositories

- **[PlutoSDR_RTLSDR_Main](https://github.com/JOhNdOe-hue-cyber/PlutoSDR_RTLSDR_Main)** — Main OFDM SDR application, PyQt5 dashboard, metrics pipeline, and two-laptop operation
- **[sdr-ofdm-wireless-channel-analysis](https://github.com/JOhNdOe-hue-cyber/sdr-ofdm-wireless-channel-analysis)** — Public senior design SDR/OFDM wireless channel analysis platform

## Hardware & Requirements

- **Transmitter:** Analog Devices ADALM-PLUTO (PlutoSDR)
- **Receiver:** RTL-SDR
- **SDR Environment:** GNU Radio 3.10.12.0 via [radioconda](https://github.com/ryanvolz/radioconda) (includes PyQt5, NumPy, SciPy; Windows 10/11)
- **Web Dashboard:** Node.js 20+ (for `project-website/`)

## OFDM Parameters

| Parameter | Value |
| --- | --- |
| FFT Length | 64 |
| Cyclic Prefix | 16 samples |
| Center Frequency | 915 MHz |
| Sample Rate | 2 MSps |
| Occupied Carriers | 48 |
| Pilot Carriers | 4 (-21, -7, 7, 21) |
| Header Modulation | BPSK |
| Payload Modulation | QPSK (configurable) |

## Signal Flow

```text
TX: message.txt -> Stream to Tagged Stream -> OFDM TX -> Channel / PlutoSDR
                                                              |
RX: File Sink <- CRC Check <- OFDM RX <- Schmidl & Cox Sync <- RTL-SDR / Channel
```

## Performance Targets

- **BER:** < 10^-3 at SNR > 10 dB
- **PAPR:** 8-12 dB (typical for 64-subcarrier OFDM)

## Quick Start (Web Dashboard)

```bash
cd project-website
npm install
npm run dev
```

For the GNU Radio SDR flowgraphs and PyQt5 dashboard, see [PlutoSDR_RTLSDR_Main](https://github.com/JOhNdOe-hue-cyber/PlutoSDR_RTLSDR_Main).

## Resources

- [GNU Radio Wiki](https://wiki.gnuradio.org/)
- [GNU Radio API Docs](https://www.gnuradio.org/doc/doxygen/)
- [PlutoSDR Wiki](https://wiki.analog.com/university/tools/pluto)

## License

Senior engineering project — Educational use.
