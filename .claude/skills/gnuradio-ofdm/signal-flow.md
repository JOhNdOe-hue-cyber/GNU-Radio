# OFDM Signal Flow Reference

## Transmitter Chain

```
message.txt (file source, loops)
  └─> Stream to Tagged Stream (adds packet_len tags, 32 bytes)
      └─> digital.ofdm_tx (hierarchical block):
          ├─ CRC32 (error detection)
          ├─ Header Formatter (OFDM packet header)
          ├─ Repack Bits (8→1 for BPSK header, 8→2 for QPSK payload)
          ├─ Chunks to Symbols (BPSK header, QPSK payload)
          ├─ Tagged Stream Mux (combine header + payload)
          ├─ OFDM Carrier Allocator (map to 48 occupied + 4 pilot subcarriers)
          ├─ FFT (64-point IFFT)
          ├─ Cyclic Prefix (add 16 samples)
          └─ Tag Gate (remove internal tags)
          └─> Complex OFDM signal (80 samples/symbol)
```

## Channel Simulation

```
OFDM TX output
  └─> Channel Model:
      ├─ AWGN (additive white Gaussian noise)
      ├─ Frequency offset (simulates oscillator mismatch)
      └─ Multipath (FIR taps for fading)
      └─> Throttle (2 MSps rate limiting)
          ├─> Frequency Sink (spectrum plot)
          ├─> Constellation Sink (I/Q diagram)
          ├─> Waterfall Sink (spectrogram)
          └─> To RX Chain
```

## Receiver Chain

```
Channel output
  └─> digital.ofdm_rx (hierarchical block):
      ├─ OFDM Sync (Schmidl & Cox: detect sync_word1, sync_word2)
      ├─ Header/Payload Demux (separate header from data)
      ├─ Remove Cyclic Prefix (80→64 samples)
      ├─ FFT (64-point forward FFT)
      ├─ Channel Estimation (using pilots and sync words)
      ├─ Frame Equalizer (header channel correction)
      ├─ OFDM Serializer (extract header symbols)
      ├─ Constellation Decoder (BPSK→bits for header)
      ├─ Packet Header Parser (extract length, metadata)
      ├─ Frame Equalizer (payload channel correction)
      ├─ OFDM Serializer (extract payload symbols)
      ├─ Constellation Decoder (QPSK→bits for payload)
      ├─ Repack Bits (chunks→bytes)
      └─ CRC32 (verify, drop bad packets)
      └─> File Sink (received_message.bin)
```

## Key Synchronization Components

### Schmidl & Cox Algorithm
- Uses sync_word1 and sync_word2 (64 complex values each)
- Correlation detects frame boundaries
- Timing accuracy critical for FFT window alignment

### Pilot-Based Tracking
- Pilots at subcarriers: -21, -7, 7, 21
- Enable continuous phase and frequency tracking
- Used for channel estimation and equalization

## OFDM Symbol Structure

```
|<---- Cyclic Prefix (16) ---->|<-------- FFT Window (64) -------->|
|      Copy of end             |    64 subcarriers (IFFT output)   |
|                              |                                    |
Total: 80 samples per OFDM symbol

Subcarrier allocation (64 total):
  [-32..-27] Guard band (null)
  [-26..-22] Data
  [-21]      Pilot
  [-20..-8]  Data
  [-7]       Pilot
  [-6..-1]   Data
  [0]        DC (null)
  [1..6]     Data
  [7]        Pilot
  [8..20]    Data
  [21]       Pilot
  [22..26]   Data
  [27..31]   Guard band (null)
```

## Modulation Constellations

### BPSK (Header)
```
  -1 ────────○────────○──────── +1
           bit=0    bit=1
```

### QPSK (Payload)
```
        Q
        │
   10   │   00
    ○   │   ○
────────┼────────── I
    ○   │   ○
   11   │   01
        │
```

## Performance Metrics

### BER (Bit Error Rate)
- Definition: (wrong bits) / (total bits)
- Target: BER < 10^-3 at SNR > 10 dB
- Measured across SNR sweep (0-30 dB)

### PAPR (Peak-to-Average Power Ratio)
- Definition: 10 * log10(peak_power / avg_power)
- Typical OFDM: 8-12 dB
- Higher = less power-efficient amplifier usage

### SNR (Signal-to-Noise Ratio)
- Controlled via noise_voltage parameter
- SNR (dB) ≈ 20 * log10(1 / noise_voltage)
