"use client";

import PageWrapper from "@/components/PageWrapper";
import BERChart from "@/components/BERChart";
import ConstellationDiagram from "@/components/ConstellationDiagram";
import PAPRStats from "@/components/PAPRStats";
import AnnotationCard from "@/components/AnnotationCard";
import { SimulationProvider } from "@/components/SimulationContext";
import { motion } from "framer-motion";
import Link from "next/link";
import { BarChart2, TrendingDown, Zap, ArrowRight, Radio } from "lucide-react";

export default function ResultsPage() {
  return (
    <PageWrapper className="flex flex-col min-h-screen bg-white dark:bg-slate-950">
      {/* Section 1 - Header */}
      <section className="bg-slate-50 dark:bg-slate-950 py-24 relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mb-6"
          >
            <Radio size={14} /> Step 3 of 4
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="text-4xl md:text-6xl font-bold mb-6 text-slate-900 dark:text-white"
          >
            What We Found
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.2 }}
            className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            Real measurements from our wireless experiments
          </motion.p>
        </div>
      </section>

      <SimulationProvider>
        {/* Section 2 - BER Chart */}
        <section className="py-16 bg-white dark:bg-slate-950">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-10 items-start">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    <BarChart2 size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Bit Error Rate vs Signal Strength
                  </h2>
                </div>
                <BERChart />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-center"
              >
                <AnnotationCard title="What this shows" variant="info">
                  This graph shows how many data bits get corrupted (vertical axis) as the
                  radio signal gets stronger (horizontal axis). The goal was BER below
                  1-in-1000 (10&#8315;&#179;) at a signal strength above 10 dB — our AWGN channel
                  hit this target. The steeper the curve drops, the better.
                </AnnotationCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 3 - Constellation Diagram */}
        <section className="py-16 bg-slate-50 dark:bg-slate-950/50">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid lg:grid-cols-5 gap-10 items-start">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2 }}
                className="lg:col-span-3"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                    <TrendingDown size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Signal Constellation
                  </h2>
                </div>
                <ConstellationDiagram />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-center lg:col-span-2"
              >
                <AnnotationCard title="Tight clusters = clean signal" variant="success">
                  Each dot represents a received data symbol. In a perfect channel, all
                  dots cluster tightly around 4 points (QPSK). As noise increases (drag
                  the slider), dots spread out — enough spread and the receiver mistakes
                  one symbol for another, causing bit errors. Our measured clusters stayed
                  tight at ~13 dB SNR.
                </AnnotationCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 4 - PAPR */}
        <section className="py-16 bg-white dark:bg-slate-950">
          <div className="container mx-auto px-4 max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.2 }}
              className="mb-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                  <Zap size={20} />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Peak-to-Average Power Ratio
                </h2>
              </div>
              <PAPRStats />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.2 }}
            >
              <AnnotationCard title="Power Efficiency" variant="warning">
                PAPR measures how &quot;spiky&quot; the signal is. High peaks require expensive
                linear amplifiers. Our system measured ~9.5 dB PAPR — typical for
                64-subcarrier OFDM. Lower is better for battery-powered devices.
              </AnnotationCard>
            </motion.div>
          </div>
        </section>
      </SimulationProvider>

      {/* Section 5 - Key Findings */}
      <section className="py-16 bg-slate-900 border-t border-slate-800">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold text-white mb-2">Key Findings</h2>
            <p className="text-slate-400">
              What our measurements confirmed about OFDM performance
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="bg-slate-950 rounded-2xl border border-slate-800 p-8 mb-10"
          >
            <ul className="space-y-4">
              {[
                "AWGN performance matched theory: BER < 10\u207B\u00B3 at SNR > 10 dB \u2713",
                "Rayleigh fading needed 10\u201315 dB more signal strength to achieve the same reliability",
                "Hardware PAPR of ~9.5 dB confirmed simulation predictions within 2 dB",
                "Average wireless throughput: ~363 kbps at 2 MSps sample rate",
              ].map((finding, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.2 }}
                  className="flex items-start gap-3 text-white"
                >
                  <span className="text-blue-300 mt-0.5 flex-shrink-0 text-lg leading-none">
                    &bull;
                  </span>
                  <span className="leading-relaxed">{finding}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            <Link
              href="/data"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-colors shadow-lg"
            >
              Explore the Full Dataset
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>
    </PageWrapper>
  );
}
