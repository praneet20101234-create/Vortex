"use client";
import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Edges, Html, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { Zone } from "@/lib/types";

export type ZoneView = Zone & { heat: number };
export type SceneColors = { bg: string; ground: string; sky: string; grid1: string; grid2: string; slab?: string };

// Ramp: mist green (fine) -> soft terracotta -> terracotta (wasting)
const STONE = new THREE.Color("#d9f0e9");
const OCHRE = new THREE.Color("#dcae94");
const CLAY = new THREE.Color("#b0603a");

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
  annotate = false,
}: {
  zone: ZoneView;
  cols: number;
  selected: boolean;
  onSelect: (id: string) => void;
  annotate?: boolean;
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
        <Edges color={selected ? "#20bfa9" : annotate ? "#1e2b33" : "#5f7682"} lineWidth={selected ? 2 : 1} />
      </mesh>
      {/* glazing band on the street face */}
      <mesh position={[0, 0.08, D / 2 + 0.006]}>
        <planeGeometry args={[W * 0.78, H * 0.42]} />
        <meshStandardMaterial color="#102b3f" roughness={0.2} metalness={0.3} transparent opacity={0.75} />
      </mesh>
      {annotate ? (
        <Html zIndexRange={[20, 0]} distanceFactor={9} position={[-W / 2 + 0.12, H / 2 - 0.1, D / 2 + 0.02]} style={{ pointerEvents: "none" }}>
          <div style={{ fontFamily: "var(--font-plex-mono)" }} className="-translate-y-full whitespace-nowrap border-l-2 border-[var(--sr-fg,#fff)] bg-[var(--sr-bg,#0a0d0f)]/85 px-1.5 py-1 text-[9px] uppercase leading-[1.3] tracking-[0.06em] text-[var(--sr-fg,#fff)]">
            <div className={selected ? "text-[#20bfa9]" : ""}>{zone.id} {zone.name}</div>
            <div className="opacity-65">{zone.tempC.toFixed(1)} °C · AC {zone.hoursOn} h/day</div>
          </div>
        </Html>
      ) : (
      <Html center zIndexRange={[20, 0]} distanceFactor={9} position={[0, -0.36, D / 2 + 0.02]} style={{ pointerEvents: "none" }}>
        <div
          style={{ fontFamily: "var(--font-plex-sans)", fontVariantNumeric: "tabular-nums" }}
          className={`flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-px text-[10px] font-semibold shadow-[0_1px_3px_rgba(16,43,63,0.35)] ${selected ? "bg-[#20bfa9] text-[#102b3f]" : "bg-white text-[#102b3f]"}`}
        >
          <span className="font-medium opacity-70">{zone.name}</span>
          {Math.round(zone.tempC)}°
        </div>
      </Html>
      )}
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
  theme = "dark",
  colors,
}: {
  zones: ZoneView[];
  floors: number;
  cols: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  shadeWest: boolean;
  theme?: "dark" | "black" | "light";
  colors?: SceneColors;
}) {
  const T = colors ?? {
    dark: { bg: "#102b3f", ground: "#18394f", sky: "#36566a", grid1: "", grid2: "" },
    black: { bg: "#0a0d0f", ground: "#0d1114", sky: "#2a3035", grid1: "#1f2a31", grid2: "#121a20" },
    light: { bg: "#e8dfd0", ground: "#ddd2bf", sky: "#b9a98f", grid1: "", grid2: "" },
  }[theme];
  const width = cols * (W + 0.04);
  const height = floors * FLOOR;
  return (
    <Canvas shadows camera={{ position: [8.2, 5.6, 8.8], fov: 36 }} onPointerMissed={() => onSelect(null)} dpr={[1, 2]}>
      <color attach="background" args={[T.bg]} />
      <fog attach="fog" args={[T.bg, 14, 30]} />
      <hemisphereLight args={["#f4fbf9", T.sky, 1.0]} />
      <directionalLight
        position={[-6, 9, 5]}
        intensity={1.8}
        color="#ffffff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <group position={[0, -height / 2, 0]}>
        {zones.map((z) => (
          <ZoneBox key={z.id} zone={z} cols={cols} selected={selected === z.id} onSelect={onSelect} annotate={theme === "black"} />
        ))}
        {/* floor slabs and roof parapet */}
        {Array.from({ length: floors + 1 }).map((_, i) => (
          <mesh key={i} position={[0, i * FLOOR + 0.03, 0]} castShadow receiveShadow>
            <boxGeometry args={[width + 0.24, 0.07, D + 0.24]} />
            <meshStandardMaterial color={T.slab ?? "#e8f3ef"} roughness={1} />
          </mesh>
        ))}
        {/* west shade fins */}
        {shadeWest && (
          <group position={[-width / 2 - 0.28, height / 2, 0]}>
            {Array.from({ length: 7 }).map((_, i) => (
              <mesh key={i} position={[0, 0, -1.2 + i * 0.4]} castShadow>
                <boxGeometry args={[0.36, height, 0.04]} />
                <meshStandardMaterial color="#20bfa9" roughness={0.8} />
              </mesh>
            ))}
          </group>
        )}
        {theme === "black" && <gridHelper args={[40, 40, T.grid1, T.grid2]} position={[0, 0.005, 0]} />}
        {/* ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color={T.ground} roughness={1} />
        </mesh>
        <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={16} blur={2.4} far={6} />
      </group>
      <OrbitControls autoRotate autoRotateSpeed={0.25} enablePan={false} minDistance={6} maxDistance={16} maxPolarAngle={1.4} />
    </Canvas>
  );
}
