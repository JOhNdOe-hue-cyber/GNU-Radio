"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, FileText, Globe, Archive, Search, ExternalLink, Eye, Download, X, GraduationCap, ClipboardList } from 'lucide-react';

// Define the Reference Interface
interface Reference {
  title: string;
  author: string;
  desc: string;
  type: 'Book' | 'IEEE Paper' | 'Journal Article' | 'Documentation' | 'Report' | 'Paper' | 'Standard' | 'Thesis';
  filename?: string;
  externalLink?: string;
  source?: string;
  doi?: string;
}

export default function ReferenceLibrary() {
  const [selectedRef, setSelectedRef] = useState<Reference | null>(null);
  const [filter, setFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const references: Reference[] = useMemo(() => [
    {
      title: "Software-Defined Radio for Engineers",
      author: "Collins, Getz, Pu & Wyglinski",
      desc: "The definitive SDR implementation guide using ADALM-PLUTO hardware. Covers GNU Radio, signal processing fundamentals, and practical transceiver design. Available as a free PDF from Analog Devices.",
      type: "Book",
      filename: "SDR4Engineers.pdf",
      externalLink: "https://www.analog.com/en/education/education-library/software-defined-radio-for-engineers.html",
      source: "Analog Devices / Artech House"
    },
    {
      title: "Robust Frequency and Timing Synchronization for OFDM",
      author: "Schmidl & Cox (1997)",
      desc: "Foundational IEEE paper introducing the Schmidl–Cox preamble-based synchronization algorithm used in virtually all OFDM receivers, including our GNU Radio implementation.",
      type: "IEEE Paper",
      externalLink: "https://ieeexplore.ieee.org/document/650240",
      doi: "10.1109/26.650240",
      source: "IEEE Transactions on Communications"
    },
    {
      title: "Digital Communications, 5th Edition",
      author: "Proakis & Salehi (2008)",
      desc: "Standard graduate-level textbook covering digital modulation, OFDM, channel models, and BER analysis — the theoretical backbone for our performance targets.",
      type: "Book",
      source: "McGraw-Hill · ISBN 978-0-07-295716-7"
    },
    {
      title: "IEEE 802.11a-1999 Standard",
      author: "IEEE 802.11 Working Group",
      desc: "The original Wi-Fi 5 GHz standard that first standardized OFDM in wireless networking. Defines the FFT sizes, guard intervals, and subcarrier allocation we modeled our system after.",
      type: "Standard",
      externalLink: "https://ieeexplore.ieee.org/document/815305",
      doi: "10.1109/IEEESTD.1999.90606",
      source: "IEEE Standards"
    },
    {
      title: "PAPR Reduction Techniques for OFDM Signals",
      author: "Jiang & Wu (2008)",
      desc: "Comprehensive IEEE survey of PAPR reduction methods. Provides the theoretical baseline (8–12 dB typical for 64-subcarrier OFDM) against which our measured 9.5 dB result is compared.",
      type: "IEEE Paper",
      externalLink: "https://ieeexplore.ieee.org/document/4534808",
      doi: "10.1109/TBC.2008.915770",
      source: "IEEE Transactions on Broadcasting"
    },
    {
      title: "A Measurement Study of ADALM-PLUTO SDR with IEEE 802.15.4",
      author: "Yonghan Kwon (ICTC 2022)",
      desc: "Characterizes the ADALM-PLUTO SDR's RF performance including phase noise, IQ imbalance, and throughput limitations — directly relevant to interpreting our hardware test results.",
      type: "IEEE Paper",
      filename: "adalm_pluto_ieee_study.pdf",
      externalLink: "https://ieeexplore.ieee.org/document/9952931",
      source: "IEEE Xplore · #9952931"
    },
    {
      title: "A Primer on Software Defined Radios",
      author: "Popescu & Vida",
      desc: "Accessible overview of SDR architecture, reconfigurability, and cognitive radio concepts. Published in Infocommunications Journal.",
      type: "Journal Article",
      filename: "A Primer on Software Defined Radios.pdf",
      source: "Infocommunications Journal"
    },
    {
      title: "Hands-on OFDM Signal TX/RX Using Amateur SDR",
      author: "Weldegbriel & John (2022)",
      desc: "Laboratory report demonstrating end-to-end OFDM implementation with low-cost SDR hardware — closely parallels our own experimental approach and setup.",
      type: "Paper",
      source: "Washington University CSE 574-22"
    },
    {
      title: "Design and Implementation of OFDM for GNU Radio",
      author: "Majo (2009)",
      desc: "Master's thesis from Universitat Stuttgart providing a detailed walkthrough of GNU Radio OFDM block configuration, synchronization word generation, and channel estimation.",
      type: "Thesis",
      source: "Universitat Stuttgart"
    },
    {
      title: "Implementation of Low-Rate OFDM with Low-Cost Hardware",
      author: "de Souza, Dias & Goncalves (2023)",
      desc: "Journal paper describing a complete low-cost OFDM implementation with measured BER and PAPR results comparable to our system.",
      type: "Journal Article",
      externalLink: "https://doi.org/10.14209/jcis.2023.17",
      doi: "10.14209/jcis.2023.17",
      source: "Journal of Communication & Information Systems"
    },
    {
      title: "GNU Radio Tutorials",
      author: "GNU Radio Wiki",
      desc: "Official GNU Radio documentation and tutorials covering block creation, signal processing graphs, OFDM configuration, and hardware integration.",
      type: "Documentation",
      filename: "GNU-Radio-Tutorials-Complete-Guide.pdf",
      externalLink: "https://wiki.gnuradio.org/index.php/Tutorials",
      source: "wiki.gnuradio.org"
    },
    {
      title: "SDR Based Platform for Wireless Channel Models",
      author: "Senior Project Team",
      desc: "Full project report detailing the design, implementation, and analysis of our OFDM system — including hardware setup, GNU Radio flowgraph architecture, and measured results.",
      type: "Report",
      filename: "project_objectives.pdf",
      source: "WNE Senior Design 2026"
    },
  ], []);

  // Filter categories to show
  const categories = ['All', 'Book', 'IEEE Paper', 'Journal Article', 'Standard', 'Thesis', 'Documentation', 'Report', 'Paper'];

  const filteredReferences = useMemo(() => {
    return references.filter(ref => {
      const matchesFilter = filter === 'All' || ref.type === filter;
      const matchesSearch = ref.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            ref.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [references, filter, searchQuery]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Book': return <BookOpen size={18} />;
      case 'Documentation': return <Globe size={18} />;
      case 'Archive': return <Archive size={18} />;
      case 'Report': return <ClipboardList size={18} />;
      case 'Standard': return <FileText size={18} />;
      case 'Thesis': return <GraduationCap size={18} />;
      case 'IEEE Paper':
      case 'Journal Article':
      case 'Paper': return <GraduationCap size={18} />;
      default: return <FileText size={18} />;
    }
  };

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-950/50 transition-colors duration-300 border-t border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                    Reference Library
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                    Scholarly resources, textbooks, and technical documentation used to validate the system design.
                </p>
            </div>
            
            <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
                <input 
                    type="text" 
                    placeholder="Search titles or authors..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-72 pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
                />
            </div>
        </div>

        {/* Improved Categories with Animated Pill */}
        <div className="flex flex-wrap gap-2 mb-10 p-1.5 bg-slate-200/50 dark:bg-slate-900/50 rounded-2xl w-fit">
            {categories.map((cat) => (
                <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors duration-300 z-10
                        ${filter === cat ? 'text-white' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}`}
                >
                    {cat}
                    {filter === cat && (
                        <motion.div
                            layoutId="activeTab"
                            className="absolute inset-0 bg-blue-600 rounded-xl -z-10 shadow-sm"
                            transition={{ duration: 0.2 }}
                        />
                    )}
                </button>
            ))}
        </div>
        
        <AnimatePresence mode="wait">
          <motion.div 
            key={filter + searchQuery}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[400px]"
          >
            {filteredReferences.map((ref) => (
                <div 
                    key={ref.title}
                    className="group bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:shadow-md hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-200 flex flex-col h-full"
                >
                    <div className="flex-grow">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-2.5 rounded-xl ${ref.type === 'Book' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                                {getIcon(ref.type)}
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-blue-500 transition-colors">
                                {ref.type}
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {ref.title}
                        </h3>
                        
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-3 leading-relaxed">
                            {ref.desc}
                        </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-auto">
                        <div className="overflow-hidden pr-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-slate-200 truncate">
                                {ref.author}
                            </p>
                            <p className="text-[10px] font-medium text-slate-500 truncate">
                                {ref.source || "Local Resource"}
                            </p>
                        </div>
                        
                        <div className="flex gap-2 shrink-0">
                            {ref.filename && (
                                <button 
                                    onClick={() => setSelectedRef(ref)}
                                    className="p-2.5 text-slate-400 hover:text-white hover:bg-blue-600 dark:bg-slate-800 rounded-xl transition-all shadow-sm"
                                    title="View PDF"
                                >
                                    <Eye size={16} />
                                </button>
                            )}
                            {ref.externalLink && (
                                <a 
                                    href={ref.externalLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="p-2.5 text-slate-400 hover:text-white hover:bg-blue-600 dark:bg-slate-800 rounded-xl transition-all shadow-sm"
                                    title="External Source"
                                >
                                    <ExternalLink size={16} />
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {filteredReferences.length === 0 && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800"
            >
                <Search className="mx-auto text-slate-300 mb-4" size={48} />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">No matches found</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Try adjusting your search or filters.</p>
                <button 
                    onClick={() => {setFilter('All'); setSearchQuery('');}}
                    className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20"
                >
                    Clear All Filters
                </button>
            </motion.div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      <AnimatePresence>
        {selectedRef && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" 
                    onClick={() => setSelectedRef(null)}
                />
                
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white dark:bg-slate-900 w-full max-w-6xl h-[90vh] rounded-[2.5rem] flex flex-col shadow-2xl overflow-hidden relative z-10 border border-slate-200 dark:border-slate-800"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 sm:px-10 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-5">
                            <div className={`p-3.5 rounded-2xl shadow-inner ${selectedRef.type === 'Book' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30' : 'bg-blue-50 text-blue-600 dark:bg-blue-900/30'}`}>
                                {getIcon(selectedRef.type)}
                            </div>
                            <div className="overflow-hidden">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight truncate max-w-md">
                                    {selectedRef.title}
                                </h3>
                                <div className="flex items-center gap-3 mt-1.5 overflow-hidden">
                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest truncate">{selectedRef.author}</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700 shrink-0"></span>
                                    <span className="text-xs text-blue-600 dark:text-blue-400 font-bold truncate">{selectedRef.source}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <a 
                                href={`/references/${selectedRef.filename}`} 
                                download 
                                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-black rounded-2xl transition-all shadow-xl shadow-blue-500/30 active:scale-95"
                            >
                                <Download size={18} />
                                <span className="hidden sm:inline">DOWNLOAD PDF</span>
                            </a>
                            <button 
                                onClick={() => setSelectedRef(null)}
                                className="p-3 text-slate-500 hover:text-white hover:bg-red-500 dark:bg-slate-800 rounded-2xl transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>
                    </div>
                    
                    {/* PDF Content */}
                    <div className="flex-grow bg-slate-100 dark:bg-slate-950 p-2 sm:p-4">
                        <iframe 
                            src={`/references/${selectedRef.filename}`}
                            className="w-full h-full rounded-3xl bg-white shadow-2xl"
                            title={selectedRef.title}
                        />
                    </div>
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </section>
  );
}
