import { TxChain, RxChain } from "@/components/TxRxChains";
import PageWrapper from "@/components/PageWrapper";
import GlossaryTerm from "@/components/GlossaryTerm";
import MathEquation from "@/components/MathEquation";
import HardwareGallery from "@/components/HardwareGallery";

export default function DesignPage() {
  return (
    <PageWrapper className="container mx-auto px-4 py-12">
      {/* Page Header - Centered & Contained */}
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-slate-900 dark:text-slate-100">System Design</h1>

        {/* Overview */}
        <section className="mb-16">
            <p className="text-xl text-slate-700 dark:text-slate-300 leading-relaxed mb-8">
                The system architecture follows a standard digital communication chain, implemented 
                entirely in software using GNU Radio, with the physical layer transmission handled by SDRs.
            </p>
        </section>
      </div>

      <div className="space-y-20">
          {/* Transmitter Section */}
          <section>
            <div className="max-w-7xl mx-auto mb-6 flex flex-col items-center">
                <div className="flex items-center space-x-4 mb-2">
                    <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Transmitter Chain</h2>
                    <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Digital Signal Processing Stage</p>
            </div>
            
            {/* WIDE Diagram Container */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 md:p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 transition-colors overflow-hidden">
                    <TxChain />
                </div>
            </div>

            <div className="max-w-4xl mx-auto prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
              <p>
                The transmitter prepares the digital data for wireless transmission. Key steps include:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-4">
                <li>
                    <strong>Packetization:</strong> Input data is segmented into payloads with <GlossaryTerm term="CRC32" definition="Cyclic Redundancy Check: A 32-bit checksum used to detect accidental changes to raw data." /> checksums.
                </li>
                <li>
                    <strong>OFDM Modulation:</strong> Data is mapped to subcarriers (48 data, 4 pilots) and transformed via <GlossaryTerm term="IFFT" definition="Inverse Fast Fourier Transform: Converts frequency domain signals into time domain." /> (64-point).
                </li>
                <li>
                    <strong>Cyclic Prefix:</strong> A 16-sample guard interval is added to mitigate <GlossaryTerm term="ISI" definition="Inter-Symbol Interference: Distortion where one symbol interferes with subsequent symbols." />.
                </li>
                <li><strong>Hardware Interface:</strong> The baseband signal is sent to the PlutoSDR via USB for upconversion to 435 MHz.</li>
              </ul>
              
              <div className="my-8 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-lg border-l-4 border-blue-500">
                  <h4 className="text-lg font-bold mb-2">Mathematical Model: IFFT</h4>
                  <p className="mb-4">The core operation generating the OFDM symbol is the Inverse Discrete Fourier Transform:</p>
                  <MathEquation 
                    block={true}
                    equation="x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] e^{j 2\pi \frac{nk}{N}}" 
                  />
                  <p className="text-sm mt-2 text-slate-500">Where <em>N</em> is 64, <em>X[k]</em> is the modulated symbol on subcarrier <em>k</em>.</p>
              </div>

            </div>
          </section>

          {/* Receiver Section */}
          <section>
             <div className="max-w-7xl mx-auto mb-6 flex flex-col items-center">
                 <div className="flex items-center space-x-4 mb-2">
                    <div className="h-8 w-1 bg-green-600 rounded-full"></div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Receiver Chain</h2>
                    <div className="h-8 w-1 bg-green-600 rounded-full"></div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Signal Recovery & Decoding Stage</p>
            </div>

            {/* WIDE Diagram Container */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 md:p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 transition-colors overflow-hidden">
                    <RxChain />
                </div>
            </div>

            <div className="max-w-4xl mx-auto prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
              <p>
                The receiver reverses the transmission process to recover the original data:
              </p>
              <ul className="list-disc pl-6 space-y-2 mt-4">
                <li>
                    <strong>Synchronization:</strong> Schmidl & Cox algorithm detects frame start and corrects frequency offset.
                </li>
                <li>
                    <strong>OFDM Demodulation:</strong> FFT converts signal back to frequency domain; equalizer corrects channel distortion.
                </li>
                <li>
                    <strong>Error Checking:</strong> CRC32 validates packet integrity before writing to output.
                </li>
              </ul>
            </div>
          </section>

          {/* Hardware Setup - Contained */}
          <section className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-200">Hardware Configuration</h2>
            <HardwareGallery />
          </section>
      </div>
    </PageWrapper>
  );
}