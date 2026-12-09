"use client";
import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Edges, Html } from "@react-three/drei";
import * as THREE from "three";
import type { Zone } from "@/lib/types";

export type ZoneView = Zone & { heat: number };

const COLD = new THREE.Color("#22d3ee");
const MID = new THREE.Color("#facc15");
const HOT = new THREE.Color("#ef4444");

export function heatColor(heat: number) {
  const h = Math.max(0, Math.min(1, heat));
  const c = new THREE.Color();
  if (h < 0.5) c.lerpColors(COLD, MID, h / 0.5);
  else c.lerpColors(MID, HOT, (h - 0.5) / 0.5);
  return c;
}

function ZoneBox({
  zone,
  cols,
  selected,
  onSelect,
}: {
  zone: ZoneView;
  cols: number;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const ref = React.useRef<THREE.Mesh>(null);
  const mat = React.useRef<THREE.MeshStandardMaterial>(null);
  const target = React.useMemo(() => heatColor(zone.heat), [zone.heat]);
  const w = 1.8;
  const x = (zone.col - (cols - 1) / 2) * (w + 0.08);
  const y = zone.floor * 1.25 + 0.6;

  useFrame((state) => {
    if (!mat.current) return;
    mat.current.color.lerp(target, 0.08);
    mat.current.emissive.lerp(target, 0.08);
    const pulse = zone.heat > 0.65 ? 0.55 + 0.3 * Math.sin(state.clock.elapsedTime * 4) : 0.35;
    mat.current.emissiveIntensity = selected ? 0.8 : pulse;
    if (ref.current) {
      const s = selected ? 1.04 : 1;
      ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.2);
    }
  });

  return (
    <mesh
      ref={ref}
      position={[x, y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(zone.id);
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "default")}
    >
      <boxGeometry args={[w, 1.15, 2.6]} />
      <meshStandardMaterial ref={mat} color={target} emissive={target} transparent opacity={0.9} roughness={0.35} metalness={0.05} />
      <Edges color={selected ? "#ffffff" : "#0f172a"} />
      <Html center distanceFactor={9} position={[0, 0, 1.35]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-md bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {zone.id} · {zone.tempC.toFixed(1)}°
        </div>
      </Html>
    </mesh>
  );
}

function Sun() {
  const ref = React.useRef<THREE.DirectionalLight>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * 0.15;
    ref.current.position.set(Math.cos(t) * 10, 8, Math.sin(t) * 10);
  });
  return <directionalLight ref={ref} intensity={1.6} color="#fff1d6" castShadow />;
}

export default function TwinCanvas({
  zones,
  floors,
  cols,
  selected,
  onSelect,
  shadeWest,
}: {
  zones: ZoneView[];
  floors: number;
  cols: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  shadeWest: boolean;
}) {
  const width = cols * 1.88;
  return (
    <Canvas camera={{ position: [6, 4.2, 6.5], fov: 40 }} onPointerMissed={() => onSelect(null)} dpr={[1, 2]}>
      <color attach="background" args={["#020617"]} />
      <fog attach="fog" args={["#020617", 16, 34]} />
      <ambientLight intensity={0.35} />
      <Sun />
      <group position={[0, -floors * 0.6, 0]}>
        {zones.map((z) => (
          <ZoneBox key={z.id} zone={z} cols={cols} selected={selected === z.id} onSelect={onSelect} />
        ))}
        {/* roof */}
        <mesh position={[0, floors * 1.25 + 0.1, 0]}>
          <boxGeometry args={[width + 0.3, 0.12, 2.9]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {/* west shade fins */}
        {shadeWest && (
          <group position={[-width / 2 - 0.35, floors * 0.62, 0]}>
            {Array.from({ length: 6 }).map((_, i) => (
              <mesh key={i} position={[0, 0, -1.25 + i * 0.5]}>
                <boxGeometry args={[0.06, floors * 1.25, 0.32]} />
                <meshStandardMaterial color="#e2e8f0" />
              </mesh>
            ))}
          </group>
        )}
        {/* desert ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <circleGeometry args={[14, 64]} />
          <meshStandardMaterial color="#5a3d1c" roughness={1} />
        </mesh>
        <gridHelper args={[28, 28, "#7c5a2b", "#6b4a22"]} position={[0, 0.005, 0]} />
      </group>
      <OrbitControls autoRotate autoRotateSpeed={0.6} enablePan={false} minDistance={6} maxDistance={18} maxPolarAngle={1.45} />
    </Canvas>
  );
}
