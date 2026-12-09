"use client";
import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Edges, Html, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { Zone } from "@/lib/types";

export type ZoneView = Zone & { heat: number };

// Muted architectural ramp: limestone -> ochre -> terracotta
const STONE = new THREE.Color("#dcd6ca");
const OCHRE = new THREE.Color("#d6a465");
const CLAY = new THREE.Color("#a8471f");

export function heatColor(heat: number) {
  const h = Math.max(0, Math.min(1, heat));
  const c = new THREE.Color();
  if (h < 0.5) c.lerpColors(STONE, OCHRE, h / 0.5);
  else c.lerpColors(OCHRE, CLAY, (h - 0.5) / 0.5);
  return c;
}

const W = 1.8;
const H = 1.15;
const D = 2.6;
const FLOOR = 1.28;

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
  const mat = React.useRef<THREE.MeshStandardMaterial>(null);
  const target = React.useMemo(() => heatColor(zone.heat), [zone.heat]);
  const x = (zone.col - (cols - 1) / 2) * (W + 0.04);
  const y = zone.floor * FLOOR + H / 2 + 0.06;

  useFrame(() => {
    mat.current?.color.lerp(target, 0.1);
  });

  return (
    <group position={[x, y, 0]}>
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(zone.id);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "default")}
      >
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial ref={mat} color={target} roughness={0.9} metalness={0} />
        <Edges color={selected ? "#1d1a16" : "#8c8172"} lineWidth={selected ? 2 : 1} />
      </mesh>
      {/* glazing band on the street face */}
      <mesh position={[0, 0.08, D / 2 + 0.006]}>
        <planeGeometry args={[W * 0.78, H * 0.42]} />
        <meshStandardMaterial color="#2f3b3d" roughness={0.2} metalness={0.3} transparent opacity={0.75} />
      </mesh>
      <Html center distanceFactor={9} position={[0, -0.36, D / 2 + 0.02]} style={{ pointerEvents: "none" }}>
        <div
          style={{ fontFamily: "var(--font-plex-mono)" }}
          className="whitespace-nowrap bg-[#fbf9f4] px-1 text-[10px] font-medium text-[#1d1a16] shadow-sm"
        >
          {zone.id} {zone.tempC.toFixed(1)}°
        </div>
      </Html>
    </group>
  );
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
  const width = cols * (W + 0.04);
  const height = floors * FLOOR;
  return (
    <Canvas shadows camera={{ position: [6.5, 4.6, 7], fov: 38 }} onPointerMissed={() => onSelect(null)} dpr={[1, 2]}>
      <color attach="background" args={["#e4dac8"]} />
      <fog attach="fog" args={["#e4dac8", 14, 30]} />
      <hemisphereLight args={["#fff8ec", "#c9b89a", 0.9]} />
      <directionalLight
        position={[-6, 9, 5]}
        intensity={1.8}
        color="#fff3df"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <group position={[0, -height / 2, 0]}>
        {zones.map((z) => (
          <ZoneBox key={z.id} zone={z} cols={cols} selected={selected === z.id} onSelect={onSelect} />
        ))}
        {/* floor slabs and roof parapet */}
        {Array.from({ length: floors + 1 }).map((_, i) => (
          <mesh key={i} position={[0, i * FLOOR + 0.03, 0]} castShadow receiveShadow>
            <boxGeometry args={[width + 0.24, 0.07, D + 0.24]} />
            <meshStandardMaterial color="#efeae0" roughness={1} />
          </mesh>
        ))}
        {/* west shade fins */}
        {shadeWest && (
          <group position={[-width / 2 - 0.28, height / 2, 0]}>
            {Array.from({ length: 7 }).map((_, i) => (
              <mesh key={i} position={[0, 0, -1.2 + i * 0.4]} castShadow>
                <boxGeometry args={[0.36, height, 0.04]} />
                <meshStandardMaterial color="#d8cfbe" roughness={1} />
              </mesh>
            ))}
          </group>
        )}
        {/* ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#e4dac8" roughness={1} />
        </mesh>
        <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={16} blur={2.4} far={6} />
      </group>
      <OrbitControls autoRotate autoRotateSpeed={0.25} enablePan={false} minDistance={6} maxDistance={16} maxPolarAngle={1.4} />
    </Canvas>
  );
}
