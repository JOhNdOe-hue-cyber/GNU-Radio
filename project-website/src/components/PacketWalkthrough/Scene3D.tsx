"use client";

import React, { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Float } from "@react-three/drei";
import * as THREE from "three";
import { useWalkthrough } from "./PacketWalkthroughContext";

// ─── SDR Hardware Models ────────────────────────────────────────────────────────

function PlutoSDR({ position, emissiveIntensity = 0 }: { position: [number, number, number], emissiveIntensity?: number }) {
  return (
    <group position={position}>
      {/* Main body */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.0, 0.3, 0.7]} />
        <meshStandardMaterial color="#1e40af" metalness={0.4} roughness={0.6} />
      </mesh>
      {/* Top ridge */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.9, 0.02, 0.6]} />
        <meshStandardMaterial color="#1e3a8a" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* TX Antenna (Right side, facing RX) */}
      <group position={[0.5, 0.2, 0.2]}>
        <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.1]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} />
        </mesh>
        <mesh position={[0.15, 0.3, 0]} rotation={[0, 0, -Math.PI/12]}>
          <cylinderGeometry args={[0.015, 0.015, 0.7]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </group>
      {/* RX Antenna (Right side, facing RX) */}
      <group position={[0.5, 0.2, -0.2]}>
        <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.1]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} />
        </mesh>
        <mesh position={[0.15, 0.3, 0]} rotation={[0, 0, -Math.PI/12]}>
          <cylinderGeometry args={[0.015, 0.015, 0.7]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </group>
      {/* Glow indicator */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.1, 0.02, 0.1]} />
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={emissiveIntensity} />
      </mesh>
    </group>
  );
}

function RtlSDR({ position, emissiveIntensity = 0 }: { position: [number, number, number], emissiveIntensity?: number }) {
  return (
    <group position={position}>
      {/* Main body (silver dongle) */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.8, 0.25, 0.4]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.4} />
      </mesh>
      {/* USB connector (facing left/away from TX) */}
      <mesh position={[0.45, 0.15, 0]}>
        <boxGeometry args={[0.2, 0.1, 0.15]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Antenna connector (facing right/towards TX) */}
      <group position={[-0.4, 0.15, 0]}>
        <mesh position={[-0.05, 0, 0]} rotation={[0, 0, Math.PI/2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.1]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.8} />
        </mesh>
        {/* Long Antenna pointing up and towards TX slightly */}
        <mesh position={[-0.15, 0.5, 0]} rotation={[0, 0, Math.PI/8]}>
          <cylinderGeometry args={[0.015, 0.015, 1.2]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
      </group>
      {/* Glow indicator */}
      <mesh position={[0, 0.28, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={emissiveIntensity} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// ─── Radio Waves ───────────────────────────────────────────────────────────────

function RadioWaves({ txX, active }: { txX: number; active: boolean }) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((mesh, i) => {
      if (!active) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const t = (clock.elapsedTime * 1.5 + i * 0.333) % 1;
      const scale = 0.2 + t * 4;
      mesh.scale.setScalar(scale);
      const mat = (mesh as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = (1 - t) * 0.6;
    });
  });

  return (
    <group ref={groupRef} position={[txX + 0.65, 0.5, 0.2]} rotation={[0, Math.PI / 2, 0]}>
      {[0, 1, 2].map(i => (
        <mesh key={i}>
          <torusGeometry args={[0.5, 0.015, 16, 64]} />
          <meshStandardMaterial color="#3b82f6" transparent opacity={0} emissive="#3b82f6" emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// ─── OFDM Packet Indicator (Time-Frequency Grid) ─────────────────────────────

interface PacketIndicatorProps {
  stage: number;
  txX: number;
  rxX: number;
}

function PacketIndicator({ stage, txX, rxX }: PacketIndicatorProps) {
  const groupRef = useRef<THREE.Group>(null!);

  const targetX =
    stage <= 1 ? txX + 0.8
    : stage === 2 ? (txX + rxX) / 2
    : rxX - 0.8;

  const currentX = useRef(targetX);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    currentX.current += (targetX - currentX.current) * Math.min(1, delta * 5);
    groupRef.current.position.x = currentX.current;
    groupRef.current.position.y = 0.7 + Math.sin(Date.now() * 0.003) * 0.05;

    if (stage === 2) {
      groupRef.current.rotation.y += delta * 1.5;
      groupRef.current.rotation.x += delta * 0.5;
    } else {
      groupRef.current.rotation.y += (0 - groupRef.current.rotation.y) * delta * 4;
      groupRef.current.rotation.x += (0 - groupRef.current.rotation.x) * delta * 4;
    }
  });

  const baseColor = stage <= 1 ? "#3b82f6" : stage === 2 ? "#f59e0b" : "#22c55e";
  const pilotColor = stage === 2 ? "#ef4444" : "#fbbf24"; // Red when in transit, amber otherwise

  return (
    <group ref={groupRef}>
      {Array.from({ length: 24 }).map((_, i) => {
        const timeIdx = i % 4;
        const freqIdx = Math.floor(i / 4);
        const x = (timeIdx - 1.5) * 0.08;
        const y = (freqIdx - 2.5) * 0.08;
        
        // Emphasize pilot subcarriers (e.g., indices 1 and 4) to highlight OFDM structure
        const isPilot = freqIdx === 1 || freqIdx === 4;
        const color = isPilot ? pilotColor : baseColor;

        return (
          <mesh key={i} position={[x, y, 0]}>
            <boxGeometry args={[0.06, 0.06, 0.02]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

// ─── Noise cloud ──────────────────────────────────────────────────────────────

const MAX_NOISE = 100;

interface NoiseCloudProps {
  noiseLevel: number;
  txX: number;
  rxX: number;
}

function NoiseCloud({ noiseLevel, txX, rxX }: NoiseCloudProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useRef<{x: number, y: number, z: number, phase: number, speed: number, scale: number}[] | null>(null);

  React.useEffect(() => {
    if (!particles.current) {
      particles.current = Array.from({ length: MAX_NOISE }, () => {
        const cx = (txX + rxX) / 2 + (Math.random() - 0.5) * 2;
        const radius = 0.2 + Math.random() * 0.8;
        const theta = Math.random() * Math.PI * 2;
        return {
          x: cx,
          y: 0.5 + Math.sin(theta) * radius,
          z: Math.cos(theta) * radius,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 2,
          scale: 0.01 + Math.random() * 0.03
        };
      });
    }
  }, [txX, rxX]);

  const count = Math.floor(noiseLevel * MAX_NOISE);

  useFrame(({ clock }) => {
    if (!meshRef.current || !particles.current) return;
    for (let i = 0; i < MAX_NOISE; i++) {
      if (i < count) {
        const p = particles.current[i];
        dummy.position.set(
          p.x + Math.sin(clock.elapsedTime * p.speed + p.phase) * 0.3,
          p.y + Math.cos(clock.elapsedTime * p.speed * 0.7 + p.phase) * 0.3,
          p.z
        );
        dummy.scale.setScalar(p.scale);
      } else {
        dummy.position.set(0, -999, 0);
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
      <meshStandardMaterial color="#f87171" emissive="#ef4444" emissiveIntensity={0.5} transparent opacity={0.6} />
    </instancedMesh>
  );
}

// ─── Full scene ────────────────────────────────────────────────────────────────

function Scene() {
  const { stage, noiseLevel } = useWalkthrough();
  const txX = -2.0;
  const rxX = 2.0;

  const txGlow = stage <= 1 ? 0.6 : 0.0;
  const rxGlow = stage >= 3 ? 0.6 : 0.0;
  const showNoise = stage >= 2;
  const showWaves = stage === 2;

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 6, 4]} intensity={1.5} />
      <pointLight position={[-3, 2, 2]} intensity={1.0} color="#3b82f6" />
      <pointLight position={[3, 2, 2]} intensity={1.0} color="#22c55e" />

      {/* Hardware Models */}
      <PlutoSDR position={[txX, 0, 0]} emissiveIntensity={txGlow} />
      <RtlSDR position={[rxX, 0, 0]} emissiveIntensity={rxGlow} />

      {/* 3D Hardware Labels using Drei */}
      <Float speed={2} rotationIntensity={0} floatIntensity={1} floatingRange={[0, 0.05]}>
        <Html position={[txX, 1.3, 0]} center className="pointer-events-none">
          <div className="bg-slate-900/80 backdrop-blur-md border border-blue-500/30 text-blue-300 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap shadow-lg uppercase tracking-wider">
            PlutoSDR (TX)
          </div>
        </Html>
      </Float>

      <Float speed={2} rotationIntensity={0} floatIntensity={1} floatingRange={[0, 0.05]}>
        <Html position={[rxX, 1.1, 0]} center className="pointer-events-none">
          <div className="bg-slate-900/80 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap shadow-lg uppercase tracking-wider">
            RTL-SDR (RX)
          </div>
        </Html>
      </Float>

      {/* Visual Effects */}
      <RadioWaves txX={txX} active={showWaves} />

      {showNoise && (
        <NoiseCloud noiseLevel={noiseLevel} txX={txX + 0.7} rxX={rxX - 0.7} />
      )}

      {/* Data Payload */}
      <PacketIndicator stage={stage} txX={txX} rxX={rxX} />
    </>
  );
}

// ─── Exported component ────────────────────────────────────────────────────────

export default function Scene3D() {
  const { stage } = useWalkthrough();

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
      <Canvas
        camera={{ position: [0, 1.2, 5.5], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>

      {/* Stage indicator overlay */}
      <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-700/50 rounded-xl px-4 py-2 text-xs font-mono shadow-xl pointer-events-none">
        <span className="text-slate-400">Payload State: </span>
        <span className={
          stage <= 1 ? "text-blue-400 font-bold" :
          stage === 2 ? "text-amber-400 font-bold" :
          "text-emerald-400 font-bold"
        }>
          {stage <= 1 ? "Encoding at TX" : stage === 2 ? "In Transit (Air)" : "Decoding at RX"}
        </span>
      </div>
    </div>
  );
}
