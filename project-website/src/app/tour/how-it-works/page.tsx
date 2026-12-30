"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import PageWrapper from "@/components/PageWrapper";
import SignalChain from "@/components/SignalChain";
import { TxChain, RxChain } from "@/components/TxRxChains";
import MathEquation from "@/components/MathEquation";
import GlossaryTerm from "@/components/GlossaryTerm";
import HardwareGallery from "@/components/HardwareGallery";
import { motion } from "framer-motion";
import { Radio, ChevronDown, ChevronUp, FlaskConical } from "lucide-react";

const PacketWalkthrough = dynamic(() => import("@/components/PacketWalkthrough"), {
  ssr: false,
  loading: () => (
    <div className="h-64 sm:h-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 flex items-center justify-center">
      <div className="text-slate-500 text-sm animate-pulse">Loading walkthrough…</div>
    </div>
  ),
});

export default function HowItWorksPage() {
  const [activeTab, setActiveTab] = useState<"tx" | "rx">("tx");
  const [mathOpen, setMathOpen] = useState(false);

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
            <Radio size={14} /> Step 2 of 4
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="text-4xl md:text-6xl font-bold mb-6 text-slate-900 dark:text-white"
          >
            Inside the Radio
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.2 }}
            className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            How we built a complete wireless system from first principles
          </motion.p>
        </div>
      </section>

      {/* Section 2 - Signal Chain */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-4xl mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed mb-8">
              Data starts as text on a laptop, gets converted into radio waves, travels
              through the air, and is reassembled on another computer — all in milliseconds.
            </p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              The Complete Signal Path
            </h2>
          </motion.div>
        </div>
        <SignalChain />
      </section>

      {/* Section 3 - Transmitter & Receiver */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
              Step by Step: TX &rarr; RX
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Click through each processing block to see exactly what happens to your
              data at every stage.
            </p>
          </motion.div>

          {/* Tab Toggle */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
              <button
                onClick={() => setActiveTab("tx")}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2
                  ${activeTab === "tx"
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
              >
                <Radio size={14} />
                Transmitter
              </button>
              <button
                onClick={() => setActiveTab("rx")}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2
                  ${activeTab === "rx"
                    ? "bg-green-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
              >
                <Radio size={14} />
                Receiver
              </button>
            </div>
          </div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "tx" ? <TxChain /> : <RxChain />}
          </motion.div>

          {/* Contextual description with GlossaryTerms */}
          <div className="mt-8 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            {activeTab === "tx" ? (
              <p>
                Each packet is wrapped with a CRC32 checksum before transmission so the
                receiver can detect corruption. The cyclic prefix added by the prefixer
                creates a guard interval that prevents{" "}
                <GlossaryTerm
                  term="ISI"
                  definition="Inter-Symbol Interference: when a delayed copy of one symbol overlaps with the next symbol, causing decoding errors."
                />{" "}
                caused by multipath reflections in the wireless channel.
              </p>
            ) : (
              <p>
                At the receiver, Schmidl &amp; Cox synchronization detects the frame
                boundary before the FFT runs. After equalization, the{" "}
                <GlossaryTerm
                  term="CRC32"
                  definition="Cyclic Redundancy Check (32-bit): a checksum appended to each packet. The receiver recomputes it; a mismatch means the packet was corrupted and is discarded."
                />{" "}
                check verifies each packet is intact — corrupted packets are silently
                discarded rather than forwarded as bad data.
              </p>
            )}
          </div>

          {/* Collapsible math section */}
          <div className="mt-6">
            <button
              onClick={() => setMathOpen(!mathOpen)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full"
            >
              <FlaskConical size={16} className="text-blue-500" />
              <span>For the math lovers</span>
              {mathOpen ? (
                <ChevronUp size={16} className="ml-auto text-slate-400" />
              ) : (
                <ChevronDown size={16} className="ml-auto text-slate-400" />
              )}
            </button>

            {mathOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"
              >
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 font-medium uppercase tracking-wider">
                  The IDFT — heart of every OFDM transmitter
                </p>
                <div className="flex justify-center overflow-x-auto py-4">
                  <MathEquation
                    equation="x[n] = \frac{1}{N}\sum_{k=0}^{N-1}X[k]e^{j2\pi kn/N}"
                    block
                  />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 text-center mt-2 leading-relaxed">
                  The Inverse Discrete Fourier Transform (IDFT) converts frequency-domain
                  subcarriers into a time-domain OFDM symbol
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Section 4 - Hardware Gallery */}
      <section className="py-16 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
              The Hardware
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              We used two software-defined radio devices: one to transmit and one to receive.
            </p>
          </motion.div>
          <HardwareGallery />
        </div>
      </section>

      {/* Section 5 - Packet Walkthrough */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
              Follow the Packet
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Step through all 5 stages of the OFDM pipeline — type your own message and
              watch it transform from text to radio waves and back again.
            </p>
          </motion.div>

          <PacketWalkthrough />
        </div>
      </section>
    </PageWrapper>
  );
}
