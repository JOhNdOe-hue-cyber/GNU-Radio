"use client";

import PageWrapper from "@/components/PageWrapper";
import { motion } from "framer-motion";
import { Target, Lightbulb, Zap, CheckCircle2, MessageSquare, Radio, Cpu } from "lucide-react";

export default function ProblemPage() {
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
            <Radio size={14} /> Step 1 of 4
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.2 }}
            className="text-4xl md:text-6xl font-bold mb-6 text-slate-900 dark:text-white"
          >
            Why Wireless Is Hard
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.2 }}
            className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            Understanding the challenges that OFDM was designed to solve
          </motion.p>
        </div>
      </section>

      {/* Section 2 - Analogy */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
            className="bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-10"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <MessageSquare size={28} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                Imagine a crowded room...
              </h2>
            </div>

            <div className="space-y-4 text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
              <p>
                Wireless signals face the same problems as trying to have a conversation
                in a noisy room. Your voice — the signal — gets drowned out by background
                noise, bounces off walls creating echoes (multipath), and competes with
                everyone else talking at once (interference).
              </p>
              <p>
                Traditional radio systems try to shout louder over a single wide channel.
                OFDM takes a smarter approach: instead of one loud conversation, it splits
                your data into dozens of quiet, simultaneous whispers — each in its own
                narrow frequency lane.
              </p>
              <p>
                The result is a system that is far more resilient to the chaos of the
                real wireless world, which is why every modern wireless standard — Wi-Fi,
                4G LTE, 5G — uses some form of OFDM.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 3 - What is OFDM? */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950/50">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 mb-4 text-blue-600 dark:text-blue-400">
                <Zap size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">The Core Idea</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                The Highway Lanes Analogy
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
                Instead of sending all data down one wide highway (which gets congested and
                garbled), OFDM splits data into many parallel &quot;lanes&quot; called subcarriers.
                Each lane carries only a small piece of the data, so if one lane gets hit by
                interference, only a tiny fraction of the data is affected — and error
                correction can recover it.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mt-10">
              {[
                {
                  icon: Cpu,
                  title: "64 Subcarriers",
                  desc: "Our OFDM system divides the channel into 64 orthogonal frequency lanes, 48 of which carry actual data.",
                  color: "blue",
                },
                {
                  icon: Radio,
                  title: "Each 31.25 kHz Wide",
                  desc: "At a 2 MSps sample rate with a 64-point FFT, each subcarrier occupies just 31.25 kHz — narrow enough to resist fading.",
                  color: "purple",
                },
                {
                  icon: Lightbulb,
                  title: "Used in Wi-Fi & LTE",
                  desc: "The same fundamental principle powers 802.11a/g/n/ac Wi-Fi, 4G LTE, and 5G NR — validated by billions of devices.",
                  color: "green",
                },
              ].map(({ icon: Icon, title, desc, color }) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.2 }}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm"
                >
                  <div
                    className={`inline-flex p-3 rounded-xl mb-4
                      ${color === "blue" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : ""}
                      ${color === "purple" ? "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" : ""}
                      ${color === "green" ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : ""}
                    `}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 4 - Key Research Questions */}
      <section className="py-20 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 mb-4 text-blue-600 dark:text-blue-400">
                <Target size={20} />
                <span className="text-xs font-bold uppercase tracking-widest">Research Goals</span>
              </div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">
                What We Set Out to Answer
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Three concrete questions that guided our senior design project.
              </p>
            </div>

            <div className="space-y-4">
              {[
                "How well does spacing the lanes (orthogonality) prevent interference between neighboring subcarriers?",
                "How reliable is QPSK modulation over an unlicensed radio band when subject to real-world noise and fading?",
                "Does adding a time buffer between symbols (the cyclic prefix) actually help recover from signal reflections?",
              ].map((question, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.2 }}
                  className="flex items-start gap-4 p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800"
                >
                  <CheckCircle2 className="text-blue-500 mt-0.5 flex-shrink-0" size={22} />
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{question}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </PageWrapper>
  );
}
