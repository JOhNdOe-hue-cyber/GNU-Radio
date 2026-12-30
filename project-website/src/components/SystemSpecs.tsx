"use client";
import React, { useState } from 'react';
import { Activity, Radio, Cpu, Layers, Box, Settings2 } from 'lucide-react';

export default function SystemSpecs() {
  const [fftLen, setFftLen] = useState(64);
  const [cpLen, setCpLen] = useState(16);
  const sampleRate = 2000000;

  const subcarrierSpacing = sampleRate / fftLen;
  const symbolDuration = (fftLen + cpLen) / sampleRate;
  const efficiency = (fftLen / (fftLen + cpLen)) * 100;

  const specs = [
    { 
      label: "Sample Rate", 
      value: "2 MSps", 
      desc: "2,000,000 samples/second",
      icon: Activity,
      color: "text-blue-500"
    },
    { 
      label: "FFT Length", 
      value: fftLen.toString(), 
      desc: `${fftLen} subcarriers per symbol`,
      icon: Box,
      color: "text-purple-500"
    },
    { 
      label: "Subcarrier Spacing", 
      value: `${(subcarrierSpacing / 1000).toFixed(2)} kHz`, 
      desc: `SR / FFT = ${fftLen} carriers`,
      icon: Radio,
      color: "text-emerald-500"
    },
    { 
      label: "Cyclic Prefix", 
      value: cpLen.toString(), 
      desc: `${((cpLen/fftLen)*100).toFixed(1)}% overhead (${cpLen} samples)`,
      icon: Layers,
      color: "text-amber-500"
    },
    { 
      label: "Symbol Time", 
      value: `${(symbolDuration * 1000000).toFixed(1)} µs`, 
      desc: `Total time including CP`,
      icon: Activity,
      color: "text-indigo-500"
    },
    { 
      label: "Spectral Efficiency", 
      value: `${efficiency.toFixed(1)}%`, 
      desc: "Useful symbol time vs total",
      icon: Cpu,
      color: "text-rose-500"
    }
  ];

  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            OFDM Playground & Specs
          </h2>
          <p className="max-w-2xl mx-auto text-slate-600 dark:text-slate-400">
            Adjust implementation parameters to see how they affect the physical layer characteristics.
          </p>
        </div>

        {/* Interactive Controls */}
        <div className="max-w-4xl mx-auto mb-12 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                <Settings2 size={16} className="text-blue-500" />
                FFT Length (N)
              </label>
              <div className="flex gap-2">
                {[64, 128, 256, 512, 1024].map((val) => (
                  <button
                    key={val}
                    onClick={() => {
                        setFftLen(val);
                        // Adjust CP to maintain 25% if it was 16/64
                        setCpLen(val / 4);
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      fftLen === val 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 italic">
                Higher FFT length improves spectral efficiency but increases latency and sensitivity to frequency offset.
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                <Layers size={16} className="text-amber-500" />
                Cyclic Prefix (L)
              </label>
              <div className="flex gap-2">
                {[fftLen/8, fftLen/4, fftLen/2].map((val) => (
                  <button
                    key={val}
                    onClick={() => setCpLen(val)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                      cpLen === val 
                        ? 'bg-amber-500 text-white shadow-md' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {val} samples
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 italic">
                A longer CP provides better protection against multipath delay spread at the cost of throughput.
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {specs.map((spec, index) => {
            const Icon = spec.icon;
            return (
              <div 
                key={index} 
                className="group p-6 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
              >
                {/* Background Gradient Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative z-10 flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-900 shadow-sm group-hover:shadow transition-all duration-300 ${spec.color}`}>
                    <Icon size={24} />
                  </div>
                  
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                      {spec.label}
                    </h3>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white mb-1 group-hover:translate-x-1 transition-transform duration-300">
                      {spec.value}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {spec.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
