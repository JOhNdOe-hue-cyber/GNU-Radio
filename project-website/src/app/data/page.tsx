"use client";

import { useState } from 'react';
import BERChart from '@/components/BERChart';
import PAPRStats from '@/components/PAPRStats';
import CCDFPlot from '@/components/CCDFPlot';
import ConstellationDiagram from '@/components/ConstellationDiagram';
import SpectrogramView from '@/components/SpectrogramView';
import MetricsSummary from '@/components/MetricsSummary';
import ThroughputCard from '@/components/ThroughputCard';
import HardwarePAPRStats from '@/components/HardwarePAPRStats';
import HardwareConstellation from '@/components/HardwareConstellation';
import PerformanceScatter from '@/components/PerformanceScatter';
import HardwareSpectrumExplorer from '@/components/HardwareSpectrumExplorer';
import TimeSeriesExplorer from '@/components/TimeSeriesExplorer';
import SimulationPerformanceTable from '@/components/SimulationPerformanceTable';
import SimulationEfficiencyChart from '@/components/SimulationEfficiencyChart';
import { RunBrowserProvider } from '@/components/RunBrowserContext';
import RunSelector from '@/components/RunSelector';
import { SimulationProvider } from '@/components/SimulationContext';
import ChannelSelector from '@/components/ChannelSelector';
import PageWrapper from '@/components/PageWrapper';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

type DataSource = 'simulation' | 'hardware';

export default function DataPage() {
  const [dataSource, setDataSource] = useState<DataSource>('simulation');

  return (
    <PageWrapper className="container mx-auto px-4 py-12">
      <Link href="/tour/results" className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline mb-6">
        <ArrowLeft size={16} /> Back to Tour
      </Link>
      <h1 className="text-4xl font-bold mb-8 text-slate-900 dark:text-slate-100">Data Analysis</h1>

      {/* Tab Selector */}
      <div className="flex gap-4 mb-8 border-b border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setDataSource('simulation')}
          className={`px-6 py-3 font-semibold transition-colors relative ${
            dataSource === 'simulation'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Simulation (Theoretical)
          {dataSource === 'simulation' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
          )}
        </button>

        <button
          onClick={() => setDataSource('hardware')}
          className={`px-6 py-3 font-semibold transition-colors relative ${
            dataSource === 'hardware'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Hardware Results (Measured)
          {dataSource === 'hardware' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
          )}
        </button>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* SIMULATION TAB                                                      */}
      {/* ------------------------------------------------------------------ */}
      {dataSource === 'simulation' && (
        <SimulationProvider>
          <div className="space-y-12">

            {/* Header with channel selector */}
            <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">
                Channel Model Simulation
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Theoretical OFDM performance across five wireless channel models (AWGN, Rayleigh,
                Rician, FSPL). Select a channel model to highlight it across all charts.
              </p>
              <ChannelSelector />
            </div>

            {/* ROW 1: BER Chart (full width) */}
            <section>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  Bit Error Rate vs SNR
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  BER curves for each channel model compared to theoretical BPSK/QPSK bounds.
                  The target is BER &lt; 10<sup>−3</sup> at SNR &gt; 10 dB.
                </p>
              </div>
              <BERChart />
            </section>

            {/* ROW 2: Constellation + Spectrum (2-col) */}
            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                    Constellation Diagram
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Interactive BPSK/QPSK symbol simulation under AWGN noise.
                    Red crosshairs mark ideal decision points.
                  </p>
                </div>
                <ConstellationDiagram />
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                    Frequency Spectrum
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    OFDM subcarrier power distribution — data carriers, pilots at ±7/±21,
                    DC null, and guard bands. Adjust SNR to see noise effects.
                  </p>
                </div>
                <SpectrogramView />
              </section>
            </div>

            {/* ROW 3: PAPR Stats + CCDF (2-col) */}
            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                    PAPR Statistics
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Peak-to-Average Power Ratio for the selected channel model across the full
                    SNR range. Target: 8–12 dB.
                  </p>
                </div>
                <PAPRStats />
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                    PAPR CCDF
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Complementary CDF showing probability of exceeding a PAPR threshold for
                    N = 32, 64, and 128 subcarrier configurations.
                  </p>
                </div>
                <CCDFPlot />
              </section>
            </div>

            {/* ROW 4: Efficiency Chart (full width) */}
            <section>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  Spectral Efficiency vs SNR
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Achievable bits/s/Hz for each channel model. Higher SNR improves efficiency;
                  fading channels degrade it faster than AWGN.
                </p>
              </div>
              <SimulationEfficiencyChart />
            </section>

            {/* ROW 5: Performance Table (full width) */}
            <section>
              <div className="mb-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  Channel Model Comparison
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Key performance metrics at representative SNR points. Click a row to select that
                  channel model across all visualizations.
                </p>
              </div>
              <SimulationPerformanceTable />
            </section>

            {/* Interpretation */}
            <section className="bg-slate-50 dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">
                Interpretation
              </h2>
              <div className="space-y-4 text-slate-700 dark:text-slate-300">
                <p>
                  <strong>BER vs SNR:</strong> The AWGN channel provides the theoretical best-case
                  performance. Rayleigh fading (NLOS) degrades BER significantly at low SNR due to
                  multipath destructive interference. Rician channels fall between these extremes —
                  higher K-factor (stronger LOS component) yields performance closer to AWGN.
                </p>
                <p>
                  <strong>PAPR:</strong> PAPR is primarily determined by the OFDM modulation (number
                  of subcarriers, N=64) rather than the channel model. The theoretical CCDF shows
                  PAPR &gt; 10 dB occurs with ~10% probability, requiring linear power amplifiers with
                  sufficient dynamic range.
                </p>
                <p>
                  <strong>Spectral Efficiency:</strong> Efficiency tracks (1 − BER) × 1.5 bits/s/Hz
                  (QPSK maximum for 48/64 occupied carriers). All channels converge to the QPSK ceiling
                  at high SNR (&gt; 20 dB), but Rayleigh requires 10–15 dB more SNR than AWGN to
                  achieve the same efficiency.
                </p>
              </div>
            </section>
          </div>
        </SimulationProvider>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* HARDWARE TAB                                                        */}
      {/* ------------------------------------------------------------------ */}
      {dataSource === 'hardware' && (
        <RunBrowserProvider>
          <div className="space-y-12">
            {/* Hardware Results Header */}
            <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">
                Hardware Wireless Performance
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Real-world measurements from PlutoSDR TX → RTL-SDR RX wireless tests at 915 MHz.
                Browse individual runs below, or scroll down for aggregate statistics across all runs.
              </p>
              <RunSelector />
            </div>

            {/* ROW 1: Interactive Constellation + Spectrum Explorer */}
            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Constellation Diagram</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Received QPSK constellation points from the selected run.
                    Scroll to zoom, drag to pan, double-click to reset.
                  </p>
                </div>
                <HardwareConstellation />
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">RF Spectrum</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Measured power spectral density from the selected run. Drag the brush to zoom into a frequency range.
                  </p>
                </div>
                <HardwareSpectrumExplorer />
              </section>
            </div>

            {/* ROW 2: Time Series Explorer (full width) */}
            <section>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Signal Quality Over Time</h2>
                <p className="text-slate-600 dark:text-slate-400 mt-2">
                  PAPR and SNR time series for the selected run. Drag the brush at the bottom to zoom into a time window.
                </p>
              </div>
              <TimeSeriesExplorer />
            </section>

            {/* ROW 3: Aggregate — PAPR Stats and Performance Scatter */}
            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">PAPR Statistics</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Peak-to-Average Power Ratio aggregated across all hardware test runs. Target range: 8–12 dB.
                  </p>
                </div>
                <HardwarePAPRStats />
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Performance Analysis</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    SNR vs PAPR relationship across all test runs, color-coded by throughput.
                  </p>
                </div>
                <PerformanceScatter />
              </section>
            </div>

            {/* ROW 4: Aggregate — Signal Quality and Throughput */}
            <div className="grid lg:grid-cols-2 gap-12">
              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Signal Quality</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Aggregated signal characteristics including PAPR, SNR, power levels, and clipping.
                  </p>
                </div>
                <MetricsSummary />
              </section>

              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">System Throughput</h2>
                  <p className="text-slate-600 dark:text-slate-400 mt-2">
                    Data rate performance and spectral efficiency of the wireless OFDM link.
                  </p>
                </div>
                <ThroughputCard />
              </section>
            </div>

            {/* Hardware Interpretation */}
            <section className="bg-slate-50 dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-200">Hardware Performance Analysis</h2>
              <div className="space-y-4 text-slate-700 dark:text-slate-300">
                <p>
                  <strong>Signal Quality:</strong> The measured PAPR (~11 dB) is slightly higher than the theoretical simulation,
                  which is expected due to real-world RF impairments and nonlinearities in the hardware. The SNR of ~15 dB indicates
                  a strong received signal with minimal clipping (0%), demonstrating proper gain calibration.
                </p>
                <p>
                  <strong>Throughput:</strong> The system achieves an average throughput of ~158 kbps with a spectral efficiency
                  of 0.079 bits/Hz at a 2 MSps sample rate. This efficiency is typical for OFDM systems using BPSK/QPSK modulation
                  with overhead from cyclic prefix, pilot carriers, and protocol headers.
                </p>
                <p>
                  <strong>Variability:</strong> The standard deviation in throughput across runs reflects the dynamic nature of
                  the wireless channel, including multipath fading, interference, and packet synchronization challenges. This
                  real-world variability is not captured in idealized simulations.
                </p>
              </div>
            </section>

            {/* BER Note */}
            <section className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800">
              <h3 className="text-lg font-bold text-yellow-900 dark:text-yellow-200 mb-2">
                BER vs SNR Analysis
              </h3>
              <p className="text-yellow-800 dark:text-yellow-300">
                BER vs SNR characterization requires parameter sweep testing across multiple SNR levels.
                Current hardware runs were conducted at fixed gain settings. To generate BER curves, run
                the parameter sweep mode:{' '}
                <code className="bg-yellow-100 dark:bg-yellow-900/40 px-2 py-1 rounded">
                  python ofdm_wireless_test.py --sweep
                </code>
              </p>
            </section>
          </div>
        </RunBrowserProvider>
      )}
    </PageWrapper>
  );
}
