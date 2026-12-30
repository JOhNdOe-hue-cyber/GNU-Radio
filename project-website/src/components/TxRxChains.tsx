"use client";
import React, { useState } from 'react';
import { ArrowRight, Cpu, Radio, AlignJustify, Activity, Lock, Box, Zap, GitCommit, FileOutput, Server, ArrowLeftRight, Sliders as SlidersIcon, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type ChainType = 'tx' | 'rx';

const txBlocks = [
  { 
    name: "File Source", 
    type: "Input", 
    icon: FileOutput, 
    desc: "Message Data", 
    sub: "message.txt", 
    details: "Reads raw bytes from 'message.txt'. Can be configured to repeat.",
    code: `self.blocks_file_source_0 = blocks.file_source(gr.sizeof_char*1, 'message.txt', True, 0, 0)
self.blocks_file_source_0.set_begin_tag(pmt.string_to_symbol('file_source'))`
  },
  { 
    name: "Stream to Tagged", 
    type: "Formatting", 
    icon: AlignJustify, 
    desc: "Packetizing", 
    sub: "Len Tag", 
    details: "Chunks the continuous stream into packets of defined length (e.g., 50 bytes) for processing.",
    code: `self.blocks_stream_to_tagged_stream_0 = blocks.stream_to_tagged_stream(gr.sizeof_char, 1, packet_len, "packet_len")`
  },
  { 
    name: "CRC32 Generator", 
    type: "Coding", 
    icon: Lock, 
    desc: "Checksum Detect", 
    sub: "CRC + Header", 
    details: "Appends a 32-bit Cyclic Redundancy Check checksum to detect errors at the receiver.",
    code: `self.digital_crc32_async_bb_0 = digital.crc32_async_bb(False)`
  },
  { 
    name: "OFDM Carrier Allocator", 
    type: "Mux", 
    icon: GitCommit, 
    desc: "Subcarrier Mapping", 
    sub: "Pilots & Data", 
    details: "Maps data to 48 active subcarriers, inserts 4 pilots for sync, and nulls the rest (total 64).",
    code: `self.digital_ofdm_carrier_allocator_cvc_0 = digital.ofdm_carrier_allocator_cvc(fft_len, occupied_carriers, pilot_carriers, pilot_symbols, sync_words, "packet_len")`
  },
  { 
    name: "IFFT", 
    type: "Transform", 
    icon: Activity, 
    desc: "Freq to Time", 
    sub: "64 pts", 
    details: "Inverse Fast Fourier Transform converts the frequency domain symbols into a time domain waveform.",
    code: `self.fft_vxx_0 = fft.fft_vcc(fft_len, False, (), True, 1)`
  },
  { 
    name: "Cyclic Prefixer", 
    type: "Formatting", 
    icon: Box, 
    desc: "Guard Interval", 
    sub: "16 samples", 
    details: "Copies the last 16 samples to the front to create a guard interval against multipath delay spread.",
    code: `self.digital_ofdm_cyclic_prefixer_0 = digital.ofdm_cyclic_prefixer(fft_len, fft_len+cp_len, rolloff, "packet_len")`
  },
  { 
    name: "PlutoSDR Sink", 
    type: "Hardware", 
    icon: Radio, 
    desc: "TX Hardware", 
    sub: "915 MHz", 
    details: "Sends the baseband I/Q samples to the ADALM-PLUTO for upconversion and transmission.",
    code: `self.iio_pluto_sink_0 = iio.pluto_sink('ip:192.168.2.1', 915000000, 2000000, 200000, 0x8000, False, 10, '', 'auto')`
  },
];

const rxBlocks = [
  { 
    name: "RTL-SDR Source", 
    type: "Hardware", 
    icon: Radio, 
    desc: "RX Hardware", 
    sub: "915 MHz", 
    details: "Captures RF samples using the RTL-SDR dongle. Tuned to 915 MHz center frequency.",
    code: `self.osmosdr_source_0 = osmosdr.source(args="numchan=" + str(1) + " " + "")
self.osmosdr_source_0.set_center_freq(915e6, 0)
self.osmosdr_source_0.set_sample_rate(2e6, 0)`
  },
  { 
    name: "Schmidl & Cox Sync", 
    type: "Sync", 
    icon: ArrowLeftRight, 
    desc: "Freq & Time Sync", 
    sub: "Preamble Detect", 
    details: "Uses repeated training symbols to estimate start of frame and carrier frequency offset.",
    code: `self.digital_ofdm_sync_sc_cfb_0 = digital.ofdm_sync_sc_cfb(fft_len, cp_len, threshold, use_even_symbols)`
  },
  { 
    name: "Header/Payload Demux", 
    type: "Control", 
    icon: GitCommit, 
    desc: "Stream Split", 
    sub: "Triggered", 
    details: "Separates the robust BPSK header from the high-rate QPSK payload.",
    code: `self.digital_header_payload_demux_0 = digital.header_payload_demux(3, header_len, payload_len, "packet_len", "packet_len", False, gr.sizeof_gr_complex)`
  },
  { 
    name: "FFT", 
    type: "Transform", 
    icon: Activity, 
    desc: "Time to Freq", 
    sub: "64 pts", 
    details: "Fast Fourier Transform recovers the subcarrier values from the received time signal.",
    code: `self.fft_vxx_1 = fft.fft_vcc(fft_len, True, (), True, 1)`
  },
  { 
    name: "Channel Estimator", 
    type: "Eq", 
    icon: Zap, 
    desc: "Channel State", 
    sub: "Preamble Est", 
    details: "Estimates the channel transfer function (H) using known pilot symbols.",
    code: `self.digital_ofdm_chanest_vcvc_0 = digital.ofdm_chanest_vcvc(sync_word1, sync_word2, n_data_symbols, 1, 0, False)`
  },
  { 
    name: "Frame Equalizer", 
    type: "Eq", 
    icon: SlidersIcon, 
    desc: "Correction", 
    sub: "1-Tap Freq", 
    details: "Divides received signal by estimated channel (Y/H) to reverse distortion.",
    code: `self.digital_ofdm_frame_equalizer_vcvc_0 = digital.ofdm_frame_equalizer_vcvc(equalizer_algo, cp_len, "packet_len", True)`
  },
  { 
    name: "Constellation Decoder", 
    type: "Demod", 
    icon: Cpu, 
    desc: "Symbol to Bit", 
    sub: "BPSK/QPSK", 
    details: "Maps complex I/Q points back to bits based on the constellation grid.",
    code: `self.digital_constellation_decoder_cb_0 = digital.constellation_decoder_cb(qpsk_constellation)`
  },
  { 
    name: "CRC32 Check", 
    type: "Coding", 
    icon: Lock, 
    desc: "Integrity", 
    sub: "Drop Bad Pkts", 
    details: "Verifies checksum. Discards packet if CRC mismatch.",
    code: `self.digital_crc32_async_bb_1 = digital.crc32_async_bb(True)`
  },
  { 
    name: "File Sink", 
    type: "Output", 
    icon: Server, 
    desc: "Save Data", 
    sub: ".bin File", 
    details: "Writes validated data to 'received_message.bin' for analysis.",
    code: `self.blocks_file_sink_0 = blocks.file_sink(gr.sizeof_char*1, 'received_message.bin', False)`
  },
];

interface Block {
    name: string;
    type: string;
    icon: React.FC<{ size?: number; className?: string }>;
    desc: string;
    sub: string;
    details: string;
    code: string;
}

function ChainRenderer({ blocks, type }: { blocks: Block[], type: ChainType }) {
    const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
    const [showCode, setShowCode] = useState(false);

    return (
        <div className="relative w-full">
            <div className="flex flex-wrap justify-center gap-y-4 pt-2 pb-4 px-2">
                    {blocks.map((block, index) => {
                        const Icon = block.icon;
                        const isLast = index === blocks.length - 1;
                        const isSelected = selectedBlock === index;

                        return (
                            <div key={index} className="flex items-center">
                                {/* Block Card */}
                                <motion.button
                                    layoutId={`block-${type}-${index}`}
                                    onClick={() => {
                                        if (selectedBlock === index) {
                                            setSelectedBlock(null);
                                            setShowCode(false);
                                        } else {
                                            setSelectedBlock(index);
                                            setShowCode(false);
                                        }
                                    }}
                                    className={`relative group w-24 h-36 sm:w-28 sm:h-38 md:w-32 md:h-40 flex flex-col items-center justify-between p-2 rounded-xl border-2 transition-all duration-300 bg-white dark:bg-slate-900
                                    ${type === 'tx' 
                                        ? 'border-blue-100 dark:border-blue-900/30 hover:border-blue-400 dark:hover:border-blue-500' 
                                        : 'border-green-100 dark:border-green-900/30 hover:border-green-400 dark:hover:border-green-500'}
                                    hover:shadow-lg ${isSelected ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-slate-900' : ''}`}
                                >
                                    {/* Top Label */}
                                    <span className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full mb-1
                                        ${type === 'tx' 
                                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' 
                                            : 'bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300'}`}
                                    >
                                        {block.type}
                                    </span>

                                    {/* Icon */}
                                    <div className={`p-2 rounded-full mb-1
                                        ${type === 'tx' 
                                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' 
                                            : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}
                                    >
                                        <Icon size={18} />
                                    </div>

                                    {/* Details */}
                                    <div className="text-center w-full">
                                        <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-tight mb-1">
                                            {block.name}
                                        </h3>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">
                                            {block.sub}
                                        </p>
                                    </div>
                                    
                                    {/* Info Hint */}
                                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
                                        <Info size={12} />
                                    </div>

                                    {/* Connection Node (Visual) */}
                                    <div className={`absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 bg-white dark:bg-slate-900 z-10
                                         ${type === 'tx' ? 'border-blue-400' : 'border-green-400'}`} 
                                    />
                                    <div className={`absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 bg-white dark:bg-slate-900 z-10
                                         ${type === 'tx' ? 'border-blue-400' : 'border-green-400'}`} 
                                    />
                                </motion.button>

                                {/* Arrow Connector */}
                                {!isLast && (
                                    <div className="w-6 flex justify-center text-slate-300 dark:text-slate-700">
                                        <ArrowRight size={14} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
            </div>

            {/* Detail Panel */}
            <AnimatePresence mode="wait">
                {selectedBlock !== null && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 mx-auto max-w-2xl overflow-hidden"
                    >
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="font-bold text-lg text-slate-900 dark:text-white">
                                        {blocks[selectedBlock].name}
                                    </h4>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        {blocks[selectedBlock].type} Block
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowCode(!showCode)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2
                                        ${showCode 
                                            ? 'bg-slate-800 text-white' 
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                                >
                                    <GitCommit size={14} />
                                    {showCode ? "Hide Logic" : "View GRC Logic"}
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <p className="text-slate-600 dark:text-slate-300">
                                    {blocks[selectedBlock].details}
                                </p>

                                {showCode && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="relative"
                                    >
                                        <div className="absolute top-2 right-2 text-[10px] font-mono text-slate-500 uppercase">Python / GNU Radio</div>
                                        <pre className="p-4 bg-slate-950 text-blue-400 rounded-lg overflow-x-auto text-[11px] font-mono border border-slate-800">
                                            <code>{blocks[selectedBlock].code}</code>
                                        </pre>
                                    </motion.div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function TxChain() {
  return <ChainRenderer blocks={txBlocks} type="tx" />;
}

export function RxChain() {
  return <ChainRenderer blocks={rxBlocks} type="rx" />;
}

export default function TxRxChains() {
  const [activeTab, setActiveTab] = useState<ChainType>('tx');
  const activeBlocks = activeTab === 'tx' ? txBlocks : rxBlocks;

  return (
    <section className="py-12 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm relative z-10">
            <button
              onClick={() => setActiveTab('tx')}
              className={`px-6 py-2 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2
                ${activeTab === 'tx' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Radio size={14} />
              Transmitter
            </button>
            <button
              onClick={() => setActiveTab('rx')}
              className={`px-6 py-2 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2
                ${activeTab === 'rx' 
                  ? 'bg-green-600 text-white shadow-md' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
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
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
        >
            <ChainRenderer blocks={activeBlocks} type={activeTab} />
        </motion.div>
      </div>
    </section>
  );
}