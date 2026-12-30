"use client";

import React, { useRef, useState, useCallback, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Send, Wifi, WifiOff } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface SimState {
  noiseDb: number;   // 0–30
  distanceM: number; // 1–10
}

interface ParticleData {
  id: number;
  progress: number;  // 0→1 (mutated in place by useFrame — NOT React state)
  speed: number;
  corrupted: boolean;
  yOffset: number;
  done: boolean;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function snrFromParams(noiseDb: number, distanceM: number): number {
  const pathLoss = 20 * Math.log10(Math.max(1, distanceM));
  return Math.max(0, Math.min(30, 30 - noiseDb - pathLoss));
}

function corruptionRate(snr: number): number {
  return 1 / (1 + Math.exp(0.8 * (snr - 8)));
}

// ─── Simple box device (no drei) ───────────────────────────────────────────────

function SdrBox({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[1.2, 0.45, 0.65]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.55} />
      </mesh>
      {/* USB stub */}
      <mesh position={[0, 0, 0.38]}>
        <boxGeometry args={[0.22, 0.1, 0.06]} />
        <meshStandardMaterial color="#444" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Antenna base */}
      <mesh position={[0.38, 0.27, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.07, 8]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      {/* Antenna rod */}
      <mesh position={[0.38, 0.66, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.72, 8]} />
        <meshStandardMaterial color="#999" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

// ─── Signal beam (plain thin box, no Line from drei) ───────────────────────────

function SignalBeam({ txX, rxX }: { txX: number; rxX: number }) {
  const length = rxX - txX;
  return (
    <mesh position={[(txX + rxX) / 2, 0, 0]}>
      <boxGeometry args={[length, 0.015, 0.015]} />
      <meshStandardMaterial color="#3b82f6" transparent opacity={0.25} />
    </mesh>
  );
}

// ─── Signal particles (ref-based animation via useFrame) ───────────────────────

const MAX_PARTICLES = 24; // fixed pool size — never changes

interface ParticlesProps {
  txX: number;
  rxX: number;
  particlesRef: React.MutableRefObject<ParticleData[]>;
  onComplete: (received: number, corrupted: number) => void;
}

function SignalParticles({ txX, rxX, particlesRef, onComplete }: ParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorBuf = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const ps = particlesRef.current;
    let allDone = ps.length > 0;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = ps[i];
      if (!p) {
        // hide unused slot
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }

      if (!p.done) {
        p.progress = Math.min(1, p.progress + delta * p.speed);
        if (p.progress >= 1) p.done = true;
        else allDone = false;
      }

      const x = txX + (rxX - txX) * p.progress;
      const y = Math.sin(p.progress * Math.PI) * 0.35 + p.yOffset;
      dummy.position.set(x, y, 0);
      dummy.scale.setScalar(p.corrupted ? 0.12 : 0.085);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);

      colorBuf.set(p.corrupted ? "#ef4444" : `hsl(${210 - p.progress * 90}, 80%, 60%)`);
      meshRef.current.setColorAt(i, colorBuf);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

    if (allDone && ps.length > 0) {
      const received = ps.filter((p) => !p.corrupted).length;
      const corrupted = ps.filter((p) => p.corrupted).length;
      particlesRef.current = [];
      onComplete(received, corrupted);
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PARTICLES]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial vertexColors emissive="#ffffff" emissiveIntensity={0.15} />
    </instancedMesh>
  );
}

// ─── Noise cloud ────────────────────────────────────────────────────────────────

const MAX_NOISE = 80;

function NoiseCloud({ noiseDb, txX, rxX }: { noiseDb: number; txX: number; rxX: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const positions = useMemo(
    () =>
      Array.from({ length: MAX_NOISE }, () => ({
        x: txX + 0.3 + Math.random() * (rxX - txX - 0.6),
        y: (Math.random() - 0.5) * 1.2,
        z: (Math.random() - 0.5) * 1.0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const count = Math.floor((noiseDb / 30) * MAX_NOISE);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    for (let i = 0; i < MAX_NOISE; i++) {
      if (i < count) {
        const p = positions[i];
        dummy.position.set(p.x, p.y + Math.sin(clock.elapsedTime * p.speed + p.phase) * 0.07, p.z);
        dummy.scale.setScalar(0.04);
      } else {
        dummy.position.set(0, -999, 0); // hide off-screen
        dummy.scale.setScalar(0);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_NOISE]}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshStandardMaterial color="#f97316" transparent opacity={0.45} />
    </instancedMesh>
  );
}

// ─── Full 3D scene ──────────────────────────────────────────────────────────────

interface SceneProps {
  sim: SimState;
  particlesRef: React.MutableRefObject<ParticleData[]>;
  onComplete: (received: number, corrupted: number) => void;
}

function Scene({ sim, particlesRef, onComplete }: SceneProps) {
  const txX = -3;
  const rxX = txX + 2 + sim.distanceM * 0.5;

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 7, 5]} intensity={1.1} />
      <pointLight position={[-4, 3, 2]} intensity={0.6} color="#3b82f6" />
      <pointLight position={[4, 3, 2]} intensity={0.6} color="#22c55e" />

      <SdrBox position={[txX, 0, 0]} color="#1e40af" />
      <SdrBox position={[rxX, 0, 0]} color="#166534" />
      <SignalBeam txX={txX + 0.65} rxX={rxX - 0.65} />
      <SignalParticles
        txX={txX + 0.65}
        rxX={rxX - 0.65}
        particlesRef={particlesRef}
        onComplete={onComplete}
      />
      <NoiseCloud noiseDb={sim.noiseDb} txX={txX + 0.7} rxX={rxX - 0.7} />
    </>
  );
}

// ─── Main exported component ────────────────────────────────────────────────────

let _idCounter = 0;

export default function SDRSimulation3D() {
  const [sim, setSim] = useState<SimState>({ noiseDb: 5, distanceM: 3 });
  const [sending, setSending] = useState(false);
  const [stats, setStats] = useState({ sent: 0, received: 0, corrupted: 0 });

  // Particles live in a ref — mutated by useFrame, NEVER stored in React state
  const particlesRef = useRef<ParticleData[]>([]);

  const snr = snrFromParams(sim.noiseDb, sim.distanceM);
  const corrupt = corruptionRate(snr);

  const handleComplete = useCallback((received: number, corrupted: number) => {
    setStats((s) => ({
      sent: s.sent,
      received: s.received + received,
      corrupted: s.corrupted + corrupted,
    }));
    setSending(false);
  }, []);

  const handleSend = useCallback(() => {
    if (sending) return;
    setSending(true);

    const batch: ParticleData[] = Array.from({ length: 12 }, () => ({
      id: _idCounter++,
      progress: 0,
      speed: 0.45 + Math.random() * 0.25, // units/sec — useFrame uses delta
      corrupted: Math.random() < corrupt,
      yOffset: (Math.random() - 0.5) * 0.25,
      done: false,
    }));

    particlesRef.current = batch;
    setStats((s) => ({ ...s, sent: s.sent + batch.length }));
  }, [sending, corrupt]);

  const signalQuality = snr > 15 ? "Excellent" : snr > 8 ? "Good" : snr > 3 ? "Poor" : "Lost";
  const qualityColor =
    snr > 15 ? "text-emerald-400" : snr > 8 ? "text-blue-400" : snr > 3 ? "text-amber-400" : "text-red-400";

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950 shadow-2xl">
      {/* 3D Canvas */}
      <div className="relative h-64 sm:h-80">
        <Canvas camera={{ position: [0, 2, 8], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true }}>
          <Suspense fallback={null}>
            <Scene sim={sim} particlesRef={particlesRef} onComplete={handleComplete} />
          </Suspense>
        </Canvas>

        {/* Device labels — HTML, not 3D text */}
        <div className="absolute bottom-3 left-0 w-full flex justify-between px-8 pointer-events-none">
          <span className="text-[10px] font-bold text-blue-300 tracking-wider uppercase bg-slate-950/70 px-2 py-0.5 rounded">
            PlutoSDR (TX)
          </span>
          <span className="text-[10px] font-bold text-emerald-300 tracking-wider uppercase bg-slate-950/70 px-2 py-0.5 rounded">
            RTL-SDR (RX)
          </span>
        </div>

        {/* SNR badge */}
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono">
          <span className="text-slate-400">SNR </span>
          <span className={qualityColor}>{snr.toFixed(1)} dB</span>
          <span className="text-slate-500 ml-2">· {signalQuality}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-slate-900 border-t border-slate-800 p-4 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <WifiOff size={12} className="text-orange-400" />
                Noise Level
              </label>
              <span className="text-xs font-mono text-orange-400">{sim.noiseDb} dB</span>
            </div>
            <input
              type="range" min={0} max={30} step={1}
              value={sim.noiseDb}
              onChange={(e) => setSim((s) => ({ ...s, noiseDb: Number(e.target.value) }))}
              className="w-full h-1.5 rounded-full appearance-none bg-slate-700 accent-orange-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-600 mt-0.5">
              <span>Clean</span><span>Noisy</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Wifi size={12} className="text-blue-400" />
                Distance
              </label>
              <span className="text-xs font-mono text-blue-400">{sim.distanceM} m</span>
            </div>
            <input
              type="range" min={1} max={10} step={0.5}
              value={sim.distanceM}
              onChange={(e) => setSim((s) => ({ ...s, distanceM: Number(e.target.value) }))}
              className="w-full h-1.5 rounded-full appearance-none bg-slate-700 accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-600 mt-0.5">
              <span>1 m</span><span>10 m</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-4 text-xs font-mono">
            <span><span className="text-slate-500">Sent </span><span className="text-white">{stats.sent}</span></span>
            <span><span className="text-slate-500">OK </span><span className="text-emerald-400">{stats.received}</span></span>
            <span><span className="text-slate-500">Err </span><span className="text-red-400">{stats.corrupted}</span></span>
          </div>

          <button
            onClick={handleSend}
            disabled={sending}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all
              ${sending
                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25 active:scale-95"
              }`}
          >
            <Send size={14} />
            {sending ? "Sending…" : "Send Packet"}
          </button>
        </div>
      </div>
    </div>
  );
}
