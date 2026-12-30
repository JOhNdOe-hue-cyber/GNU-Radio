"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Radio, Cpu, Antenna } from 'lucide-react';

const hardwareItems = [
  {
    id: 'pluto',
    name: "ADALM-PLUTO",
    role: "Transmitter",
    desc: "Active Learning Module from Analog Devices. Full-duplex SDR used here for the TX side.",
    specs: ["Freq: 325 MHz - 3.8 GHz", "ADC/DAC: 12-bit", "Bandwidth: up to 20 MHz"],
    color: "blue",
    icon: Cpu
  },
  {
    id: 'rtlsdr',
    name: "RTL-SDR Blog V3",
    role: "Receiver",
    desc: "Popular low-cost SDR based on the DVB-T tuner. Excellent sensitivity for the RX side.",
    specs: ["Freq: 500 kHz - 1.7 GHz", "ADC: 8-bit", "TCXO: 1 PPM"],
    color: "green",
    icon: Radio
  },
  {
    id: 'antenna',
    name: "Dipole Antenna",
    role: "Front-end",
    desc: "Standard 435/915 MHz whip antennas. Tuned for the ISM band used in these tests.",
    specs: ["Type: Omni-directional", "Gain: 2-3 dBi", "Connector: SMA"],
    color: "purple",
    icon: Antenna
  }
];

export default function HardwareGallery() {
  const [activeItem, setActiveItem] = useState(hardwareItems[0]);

  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 overflow-hidden">
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        {/* Visual Setup Representation */}
        <div className="relative aspect-video bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden shadow-inner group">
          {/* Placeholder for actual photo */}
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 dark:text-slate-600 font-mono text-sm">
            [ Hardware Setup Photo Placeholder ]
          </div>
          
          {/* Hotspots */}
          <div className="absolute top-[30%] left-[25%]">
            <Hotspot 
                active={activeItem.id === 'pluto'} 
                onClick={() => setActiveItem(hardwareItems[0])} 
                color="blue"
            />
          </div>
          <div className="absolute top-[60%] left-[70%]">
            <Hotspot 
                active={activeItem.id === 'rtlsdr'} 
                onClick={() => setActiveItem(hardwareItems[1])} 
                color="green"
            />
          </div>
          <div className="absolute top-[10%] left-[80%]">
            <Hotspot 
                active={activeItem.id === 'antenna'} 
                onClick={() => setActiveItem(hardwareItems[2])} 
                color="purple"
            />
          </div>

          <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] text-white font-bold uppercase tracking-widest border border-white/10">
            Click Hotspots to Inspect
          </div>
        </div>

        {/* Info Card */}
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${activeItem.color}-50 dark:bg-${activeItem.color}-900/20 text-${activeItem.color}-600 dark:text-${activeItem.color}-400`}>
                  <activeItem.icon size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {activeItem.name}
                  </h3>
                  <p className={`text-sm font-bold uppercase tracking-wider text-${activeItem.color}-600 dark:text-${activeItem.color}-400`}>
                    {activeItem.role}
                  </p>
                </div>
              </div>

              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeItem.desc}
              </p>

              <div className="grid gap-2">
                {activeItem.specs.map((spec, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                    <Info size={14} className="text-slate-400" />
                    {spec}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-2 pt-4">
            {hardwareItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveItem(item)}
                className={`w-3 h-3 rounded-full transition-all ${
                  activeItem.id === item.id 
                    ? `bg-${item.color}-500 scale-125` 
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Hotspot({ active, onClick, color }: { active: boolean, onClick: () => void, color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]',
    green: 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.5)]',
    purple: 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]',
  };

  return (
    <button 
      onClick={onClick}
      className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 z-20 ${colorClasses[color]}`}
    >
      <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${colorClasses[color]}`} />
      <div className={`w-2 h-2 rounded-full bg-white transition-all ${active ? 'scale-150' : ''}`} />
    </button>
  );
}
