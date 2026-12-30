---
name: pyqt5-dashboard
description: Reference card for the OFDM Dashboard V7 PyQt5 application architecture, widget catalog, and modification recipes. Use when adding tabs, widgets, or gauges to the dashboard, debugging PyQt5 layout issues, or understanding the dashboard update cycle.
---

# PyQt5 OFDM Dashboard V7 Reference

## Component Hierarchy

```
DashboardMainWindow (QMainWindow)
├── QMenuBar (File, View, Tools, Help)
├── QToolBar (Connect, Record, Preset buttons)
├── QTabWidget (central widget)
│   ├── SignalTab      — spectrum, waterfall, constellation + hardware sidebar
│   ├── MetricsTab     — BER/PAPR/SNR/EVM gauges + history plots
│   └── StatusTab      — connection, throughput, recovery LEDs
└── QStatusBar (connection state, packet count, elapsed time)
```

## Widget Catalog

| Widget | File | Purpose |
|--------|------|---------|
| `SpectrumWidget` | `widgets/spectrum.py` | FFT power spectrum (pyqtgraph) |
| `WaterfallWidget` | `widgets/waterfall.py` | Time-frequency heatmap |
| `ConstellationWidget` | `widgets/constellation.py` | I/Q scatter plot |
| `GaugeWidget` | `widgets/gauge.py` | Circular gauge for metrics (BER, PAPR, SNR, EVM) |
| `StatusLED` | `widgets/status_led.py` | Red/yellow/green indicator LED |
| `HistoryPlotWidget` | `widgets/history_plot.py` | Time-series line chart for metric trends |
| `TimeSeriesWidget` | `widgets/time_series.py` | Generic time-domain signal plot |

## Tab Modules

| Tab | File | Size | Description |
|-----|------|------|-------------|
| `SignalTab` | `tabs/signal_tab.py` | 18.8 KB | Primary signal visualization + hardware controls sidebar |
| `MetricsTab` | `tabs/metrics_tab.py` | 10.7 KB | Gauge grid + history plots for all 5 metrics |
| `StatusTab` | `tabs/status_tab.py` | 16.0 KB | Connection, throughput, recovery state |
| `SettingsTab` | `tabs/settings_tab.py` | 19.3 KB | Configuration panels (used in settings dialog) |
| `ComparisonTab` | `tabs/comparison_tab.py` | 11.0 KB | Side-by-side run comparison |
| `RecordingTab` | `tabs/recording_tab.py` | 12.0 KB | Recording controls and file management |
| `SyncTab` | `tabs/sync_tab.py` | 8.2 KB | Synchronization diagnostics |
| `ThroughputTab` | `tabs/throughput_tab.py` | 13.2 KB | Packet rate and throughput charts |

## Core Managers

| Manager | Import | Purpose |
|---------|--------|---------|
| `ThemeManager` | `.core` | Dark/light theme switching, stylesheet generation |
| `AlertManager` | `.core` | Threshold-based alerts and notifications |
| `MetricsTracker` | `.core` | Stores metric history, computes rolling stats |
| `PresetManager` | `.core` | Save/load hardware parameter presets |
| `RecordingManager` | `.core` | Start/stop data recording, manage output files |

## Update Cycle

```
QTimer (100ms default)
  → DashboardMainWindow._on_update_timer()
    → fetch data from flowgraph reference
    → SignalTab.update_plots(data)
    → MetricsTab.update_metrics(data)
    → StatusTab.update_status(data)
    → MetricsTracker.store(metrics)
    → AlertManager.check(metrics)
```

## Key Patterns

- **Signal/Slot**: `settings_changed = pyqtSignal(dict)` for propagating hardware setting changes
- **Async I/O**: `SessionSaveWorker(QThread)` handles file writes off main thread during close
- **Theme**: All widgets call `_apply_theme()` when ThemeManager emits change signal
- **Config**: Hardware defaults loaded from `config/default.yaml` via pyyaml

## Common Modification Recipes

### Adding a new gauge to MetricsTab

1. In `tabs/metrics_tab.py`, add a `GaugeWidget` instance in `_setup_ui()`
2. Set range, label, unit, and color via constructor kwargs
3. In `update_metrics()`, call `gauge.set_value(new_val)`
4. Add threshold entry in `config/default.yaml` under `thresholds:`

### Adding a new tab

1. Create `tabs/my_tab.py` with class inheriting `QWidget`
2. Implement `_setup_ui()`, `update_data(data)`, `_apply_theme(theme)`
3. Register in `tabs/__init__.py`
4. In `main_window.py` `_setup_ui()`, add: `self.tab_widget.addTab(MyTab(), "My Tab")`
5. In `_on_update_timer()`, call `my_tab.update_data(data)`

### Adding a StatusLED

1. Import `StatusLED` from `widgets/status_led`
2. Instantiate with label: `led = StatusLED("My Status")`
3. Update state: `led.set_state("green")` / `"yellow"` / `"red"`

## Config Reference (`config/default.yaml`)

| Section | Key Settings |
|---------|-------------|
| `hardware` | `frequency: 915.0e6`, `sample_rate: 2.0e6` |
| `tx` | `attenuation: 30.0` (PlutoSDR dB) |
| `rx` | `rf_gain: 20`, `if_gain: 20`, `bb_gain: 10` (RTL-SDR) |
| `ofdm` | `fft_len: 64`, `cp_len: 16`, `packet_len: 50` |
| `thresholds` | `ber_excellent: 1e-4`, `ber_good: 1e-3`, `papr_excellent: 8.0`, `papr_good: 10.0` |
| `recovery` | Auto-recovery settings, watchdog timeouts, circuit breaker |

## Dependencies

`PyQt5>=5.15`, `pyqtgraph>=0.12`, `numpy`, `scipy`, `pyyaml`, `Pillow`
