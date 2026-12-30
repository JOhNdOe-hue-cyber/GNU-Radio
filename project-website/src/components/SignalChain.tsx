"use client";
import React from 'react';
import { Radio, Laptop, Wifi } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SignalChain() {
  const blocks = [
    { 
      title: "Laptop 1: TX Source", 
      desc: "Reads message, adds 50-byte length tags, CRC32, and OFDM framing.",
      type: "tx",
      icon: Laptop
    },
    { 
      title: "PlutoSDR Transmitter", 
      desc: "Modulates to 915 MHz carrier. 2 MSps Sample Rate.",
      type: "tx",
      icon: Radio
    },
    { 
      title: "Wireless Channel", 
      desc: "Real-world air interface. Subject to path loss, fading, and interference.",
      type: "channel",
      icon: Wifi
    },
    { 
      title: "RTL-SDR Receiver", 
      desc: "Receives 915 MHz signal. Tunable Gain (RX/IF/BB).",
      type: "rx",
      icon: Radio
    },
    { 
      title: "Laptop 2: RX Processing", 
      desc: "Schmidl & Cox Sync -> Equalization -> Demodulation -> CRC Check.",
      type: "rx",
      icon: Laptop
    }
  ];

  return (
    <section className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-1/4 left-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-20">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4"
            >
              V6 System Architecture
            </motion.h2>
            <motion.p 
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true }}
               transition={{ delay: 0.1 }}
               className="max-w-2xl mx-auto text-slate-600 dark:text-slate-400"
            >
              Two-Laptop Wireless Link: PlutoSDR (TX) to RTL-SDR (RX) over the 915 MHz ISM Band.
            </motion.p>
        </div>
        
        <div className="max-w-5xl mx-auto">
          <div className="relative">
            {/* Vertical connector line */}
            <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-700 md:-translate-x-1/2 rounded-full"></div>
            
            {/* Animated Signal Pulse */}
            <motion.div 
                className="absolute left-8 md:left-1/2 w-1 h-16 bg-gradient-to-b from-green-400 to-blue-500 md:-translate-x-1/2 z-0 blur-[1px]"
                animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            
            <div className="space-y-12">
              {blocks.map((block, index) => {
                const Icon = block.icon;
                const isLeft = index % 2 === 0;
                
                return (
                  <motion.div 
                    key={index} 
                    initial={{ opacity: 0, x: isLeft ? -50 : 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className={`relative flex items-center ${isLeft ? 'md:flex-row-reverse' : 'md:flex-row'}`}
                  >
                    
                    {/* Timeline Dot */}
                    <div className={`absolute left-8 md:left-1/2 w-8 h-8 rounded-full border-4 border-white dark:border-slate-900 transform -translate-x-1/2 z-10 flex items-center justify-center shadow-lg
                      ${block.type === 'tx' ? 'bg-green-500 text-white' : block.type === 'channel' ? 'bg-yellow-500 text-white' : 'bg-blue-500 text-white'}`}
                    >
                        <div className="w-2 h-2 bg-current rounded-full" />
                    </div>
                    
                    {/* Content Card */}
                    <div className="ml-20 md:ml-0 md:w-1/2 px-4 md:px-12">
                      <div className={`group p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 hover:shadow-xl transition-all duration-300 relative overflow-hidden
                         ${isLeft ? 'md:text-right' : 'md:text-left'}
                      `}>
                        {/* Hover accent */}
                        <div className={`absolute top-0 w-full h-1 ${block.type === 'tx' ? 'bg-green-500' : block.type === 'channel' ? 'bg-yellow-500' : 'bg-blue-500'} opacity-0 group-hover:opacity-100 transition-opacity`} />

                        <div className={`flex items-center gap-4 mb-3 ${isLeft ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                            <div className={`p-2.5 rounded-lg ${block.type === 'tx' ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' : block.type === 'channel' ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                                <Icon size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {block.title}
                            </h3>
                        </div>
                        
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                          {block.desc}
                        </p>
                        
                        <div className={`mt-4 flex ${isLeft ? 'md:justify-end' : 'md:justify-start'}`}>
                            <span className={`inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded 
                                ${block.type === 'tx' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 
                                block.type === 'channel' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300' : 
                                'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                                {block.type.toUpperCase()}
                            </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Spacer for the other side */}
                    <div className="hidden md:block md:w-1/2"></div>
                  </motion.div>
                );
              })}
            </div>
          </div>
          
          <div className="flex justify-center mt-16 gap-3 md:gap-8 flex-wrap">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-full border border-green-100 dark:border-green-900/30">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">TX (PlutoSDR)</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-full border border-yellow-100 dark:border-yellow-900/30">
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Air Channel</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-full border border-blue-100 dark:border-blue-900/30">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">RX (RTL-SDR)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}