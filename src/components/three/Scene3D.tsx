"use client";

import { useMemo, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import type { Vec3 } from "@/lib/linalg";
import { usePalette } from "@/lib/theme";

/**
 * Right-handed math-to-Three.js coordinate conversion so mathematical Z points straight up:
 *  math (x, y, z) -> Three.js [x, z, -y]
 * Preserves orientation: i=(1,0,0), j=(0,0,-1), k=(0,1,0) => i × j = k.
 */
export function toThree(v: Vec3): [number, number, number] {
 return [v[0], v[2], -v[1]];
}

function MathAxes({ extent }: { extent: number }) {
 const palette = usePalette();
 const gridLines = useMemo(() => {
  const segs: [Vec3, Vec3][] = [];
  for (let i = -extent; i <= extent; i++) {
   if (i === 0) continue;
   segs.push([
    [i, -extent, 0],
    [i, extent, 0],
   ]);
   segs.push([
    [-extent, i, 0],
    [extent, i, 0],
   ]);
  }
  return segs;
 }, [extent]);

 return (
  <group>
   {/* Subtle xy-plane reference grid */}
   {gridLines.map(([a, b], i) => (
    <Line key={i} points={[toThree(a), toThree(b)]} color={palette.gridMajor} lineWidth={0.7} transparent opacity={0.55} />
   ))}

   {/* X, Y, Z axes */}
   <Line points={[toThree([-extent, 0, 0]), toThree([extent, 0, 0])]} color="#ef4444" lineWidth={1.6} />
   <Line points={[toThree([0, -extent, 0]), toThree([0, extent, 0])]} color="#10b981" lineWidth={1.6} />
   <Line points={[toThree([0, 0, -extent]), toThree([0, 0, extent])]} color="#3b82f6" lineWidth={1.6} />

   <Html position={toThree([extent + 0.4, 0, 0])} center>
    <span className="html-label text-rose-500">x</span>
   </Html>
   <Html position={toThree([0, extent + 0.4, 0])} center>
    <span className="html-label text-emerald-500">y</span>
   </Html>
   <Html position={toThree([0, 0, extent + 0.4])} center>
    <span className="html-label text-blue-500">z</span>
   </Html>
  </group>
 );
}

export function Scene3D({
 extent = 5,
 cameraPosition = [8, 6.5, 8],
 children,
 className = "h-[380px] w-full",
}: {
 extent?: number;
 cameraPosition?: Vec3;
 children: ReactNode;
 className?: string;
}) {
 const palette = usePalette();
 const camPos = useMemo(() => toThree(cameraPosition), [cameraPosition]);

 return (
  <div
   className={`relative overflow-hidden rounded-xl border border-[#E5E5E7] bg-white dark:border-[#2A2A2E] dark:bg-[#18181B] ${className}`}
  >
   <Canvas
    dpr={[1, 2]}
    camera={{ position: camPos, fov: 42, near: 0.1, far: 200 }}
    gl={{ antialias: true, alpha: false }}
   >
    <color attach="background" args={[palette.bg]} />
    <ambientLight intensity={0.75} />
    <directionalLight position={[10, 14, 10]} intensity={0.85} />
    <directionalLight position={[-10, -6, -8]} intensity={0.35} />
    <MathAxes extent={extent} />
    {children}
    <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
   </Canvas>
   <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-md border border-[#E5E5E7] bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1A1A1A] shadow-xs dark:border-[#2A2A2E] dark:bg-[#18181B]/95 dark:text-[#E4E4E7]">
    <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
    3D WebGL
   </div>
   <div className="pointer-events-none absolute right-3 bottom-3 rounded-md border border-[#E5E5E7] bg-white/95 px-2.5 py-1 font-sans text-[10px] font-semibold text-[#555555] shadow-xs dark:border-[#2A2A2E] dark:bg-[#18181B]/95 dark:text-[#A1A1AA]">
    Drag to orbit · Scroll to zoom
   </div>
  </div>
 );
}
