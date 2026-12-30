import Link from "next/link";
import HeroAnimation from "@/components/HeroAnimation";
import StatCard from "@/components/StatCard";
import { Waves, Zap, FlaskConical, BarChart2, ArrowRight, Cpu, Radio, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-slate-950">
      {/* Hero Section — full viewport */}
      <section className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden px-4 py-20 border-b border-slate-200 dark:border-slate-800">
        <HeroAnimation />

        <div className="relative z-10 text-center max-w-4xl mx-auto mt-10">
          <div className="text-sm font-semibold tracking-widest text-slate-500 dark:text-slate-400 uppercase mb-6">
            Senior Engineering Project · Spring 2026
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight text-slate-900 dark:text-white">
            Implementation of an<br />OFDM Transceiver
          </h1>

          <p className="text-xl text-slate-600 dark:text-slate-300 mb-4 max-w-2xl mx-auto leading-relaxed">
            A complete wireless radio system built from scratch using GNU Radio and Python.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed font-mono bg-slate-100 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            Abstract: Design, simulation, and hardware realization of an Orthogonal Frequency-Division Multiplexing (OFDM) communication link utilizing ADALM-PLUTO and RTL-SDR software-defined radios.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/tour/problem"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              Start the Interactive Tour <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/data"
              className="px-8 py-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl font-semibold text-lg transition-colors shadow-sm flex items-center justify-center gap-2"
            >
              View Hardware Data <Activity className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* Tech Stack Strip */}
        <div className="relative z-10 w-full max-w-4xl mx-auto mt-16 text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Core Technologies</p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-mono text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-2"><Cpu className="w-4 h-4" /> GNU Radio</span>
            <span className="flex items-center gap-2"><Cpu className="w-4 h-4" /> Python</span>
            <span className="flex items-center gap-2"><Radio className="w-4 h-4" /> ADALM-PLUTO</span>
            <span className="flex items-center gap-2"><Radio className="w-4 h-4" /> RTL-SDR</span>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative z-10 w-full max-w-5xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 px-4">
          <StatCard value="64" label="Subcarriers" icon={<Waves size={24} />} />
          <StatCard value="2M" label="Samples/sec" icon={<Zap size={24} />} />
          <StatCard value="16" label="Hardware Tests" icon={<FlaskConical size={24} />} />
          <StatCard value="5" label="Channel Models" icon={<BarChart2 size={24} />} />
        </div>
      </section>

      {/* Project Pillars Section */}
      <section className="py-24 bg-white dark:bg-slate-900 relative">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Project Architecture
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              Our engineering process was divided into three core phases, transitioning from theoretical mathematics to physical radio frequency transmission.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Pillar 1 */}
            <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-6">
                <BarChart2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                1. Mathematical Simulation
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                Built complete software models of the OFDM pipeline in Python. We simulated the effects of Additive White Gaussian Noise (AWGN), Rayleigh fading, and Rician multipath channels to establish a theoretical baseline for Bit Error Rate (BER) performance.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-6">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                2. DSP Implementation
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                Constructed the Digital Signal Processing (DSP) flowgraphs using GNU Radio. Implemented critical synchronization algorithms (Schmidl & Cox), payload demultiplexing, one-tap frequency equalizers, and cyclic prefix handling.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl flex items-center justify-center mb-6">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                3. Hardware Realization
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                Ported the software defined radio (SDR) models to real hardware. We transmitted OFDM packets over the air at 915 MHz using an ADALM-PLUTO transmitter and verified reception integrity using an RTL-SDR across 16 distinct physical environments.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
