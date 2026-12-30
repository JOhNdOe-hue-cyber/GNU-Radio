"use client";

import Link from "next/link";
import PageWrapper from "@/components/PageWrapper";
import { motion } from "framer-motion";
import { Target, Lightbulb, Zap, Rocket, CheckCircle2, FileDown, ArrowRight, ShieldCheck, Cpu } from "lucide-react";

export default function Objectives() {
  const coreObjectives = [
    {
      title: "OFDM Transceiver Design",
      desc: "Architecting a robust PHY layer using GNU Radio blocks for subcarrier mapping and framing.",
      icon: Cpu,
      color: "blue"
    },
    {
      title: "SDR Synchronization",
      desc: "Implementing Schmidl & Cox algorithms for precise frequency and timing recovery in real-time.",
      icon: Zap,
      color: "amber"
    },
    {
      title: "Performance Benchmarking",
      desc: "Quantifying BER, PAPR, and throughput across varying wireless channel models.",
      icon: Target,
      color: "emerald"
    }
  ];

  const methodology = [
    { step: "01", title: "Simulation", desc: "Developing the loopback model in GNU Radio to verify signal integrity." },
    { step: "02", title: "PlutoSDR Integration", desc: "Transitioning to hardware transmission on the 915MHz ISM band." },
    { step: "03", title: "RTL-SDR Capture", desc: "Configuring the receiver front-end for optimal sensitivity and gain." },
    { step: "04", title: "Analysis", desc: "Post-processing captured I/Q data for BER waterfall curves." }
  ];

  return (
    <PageWrapper className="flex flex-col min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
      
      {/* Dynamic Header */}
      <section className="bg-slate-900 text-white py-24 relative overflow-hidden">
        {/* Animated Background Elements */}
        <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500 rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2" 
        />
        <motion.div 
            animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.15, 0.1] }}
            transition={{ duration: 15, repeat: Infinity, delay: 2 }}
            className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600 rounded-full blur-[100px] -translate-x-1/2 translate-y-1/2" 
        />
        
        <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold uppercase tracking-widest mb-6"
            >
                <Lightbulb size={14} />
                Senior Engineering Project
            </motion.div>
            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-6xl font-bold mb-6 tracking-tight"
            >
                Defining the <span className="text-blue-500">Mission</span>
            </motion.h1>
            <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-slate-400 max-w-2xl mx-auto font-medium"
            >
                Advancing wireless communication through Software Defined Radio implementation and performance analysis.
            </motion.p>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
            
            {/* Abstract Section - Visual Refresh */}
            <div className="mb-24">
                <div className="flex items-center gap-4 mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white">The Challenge</h2>
                    <div className="h-px flex-grow bg-slate-200 dark:bg-slate-800"></div>
                </div>
                
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="p-8 bg-blue-50 dark:bg-blue-900/10 rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30 relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/40">
                            <ShieldCheck size={24} />
                        </div>
                        <p className="text-xl text-slate-700 dark:text-slate-300 italic leading-relaxed">
                            &quot;This project introduces a Software Defined Radio (SDR) based platform for analyzing the performance of wireless channel models. 
                            Using GNU Radio and hardware such as ADALM-PLUTO, we implement a complete OFDM transceiver to quantify reliability in the face of real-world interference.&quot;
                        </p>
                    </div>
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Rocket className="text-blue-500" size={20} />
                            Key Research Questions
                        </h3>
                        <ul className="space-y-4">
                            {[
                                "How does subcarrier spacing affect frequency offset sensitivity?",
                                "What is the practical limit of QPSK over unlicensed ISM bands?",
                                "To what degree does Cyclic Prefix overhead mitigate multi-path fading?"
                            ].map((q, i) => (
                                <li key={i} className="flex gap-3 text-slate-600 dark:text-slate-400">
                                    <CheckCircle2 size={18} className="text-blue-500 shrink-0 mt-1" />
                                    {q}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Core Objectives - Card Layout */}
            <div className="mb-24">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-10 text-center">Core Objectives</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    {coreObjectives.map((obj, i) => (
                        <motion.div 
                            key={i}
                            whileHover={{ y: -8 }}
                            className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300"
                        >
                            <div className={`w-14 h-14 rounded-2xl bg-${obj.color}-50 dark:bg-${obj.color}-900/20 text-${obj.color}-600 dark:text-${obj.color}-400 flex items-center justify-center mb-6`}>
                                <obj.icon size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{obj.title}</h3>
                            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                {obj.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Methodology - Stepped Visual */}
            <div className="mb-24">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-12 text-center">The Roadmap</h2>
                <div className="grid md:grid-cols-4 gap-4 relative">
                    {/* Background line */}
                    <div className="hidden md:block absolute top-12 left-0 right-0 h-0.5 bg-slate-100 dark:bg-slate-800 -z-10"></div>
                    
                    {methodology.map((m, i) => (
                        <div key={i} className="text-center group">
                            <div className="w-24 h-24 mx-auto bg-white dark:bg-slate-900 rounded-full border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 group-hover:border-blue-500 transition-colors shadow-sm">
                                <span className="text-2xl font-black text-slate-200 dark:text-slate-800 group-hover:text-blue-500 transition-colors">
                                    {m.step}
                                </span>
                            </div>
                            <h4 className="font-bold text-slate-900 dark:text-white mb-2">{m.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 px-4">
                                {m.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Call to Action - Design Page */}
            <div className="bg-slate-900 dark:bg-blue-600 rounded-[3rem] p-10 md:p-16 relative overflow-hidden text-center text-white">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.3),transparent)] pointer-events-none"></div>
                <h2 className="text-3xl font-bold mb-6">Ready to see the architecture?</h2>
                <p className="text-blue-100 max-w-2xl mx-auto mb-10 text-lg">
                    Dive into the block-level details of our transmitter and receiver chains, including 
                    real-time frequency snapshots and GRC logic.
                </p>
                <Link 
                    href="/design" 
                    className="inline-flex items-center gap-3 px-8 py-4 bg-white text-slate-900 rounded-2xl font-black hover:bg-blue-50 transition-colors shadow-2xl"
                >
                    EXPLORE SYSTEM DESIGN
                    <ArrowRight size={20} />
                </Link>
            </div>

            {/* Download Section - Discrete */}
            <div className="mt-20 flex flex-col items-center">
                <p className="text-sm text-slate-500 dark:text-slate-500 mb-4 font-bold uppercase tracking-widest">Technical Documentation</p>
                <a 
                    href="/references/project_objectives.pdf" 
                    download
                    className="flex items-center gap-3 text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-colors font-medium"
                >
                    <FileDown size={18} />
                    Download Technical Paper (PDF, 4.2 MB)
                </a>
            </div>

        </div>
      </div>
    </PageWrapper>
  );
}