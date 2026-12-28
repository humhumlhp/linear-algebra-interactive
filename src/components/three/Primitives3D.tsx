"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { Html, Line } from "@react-three/drei";
import { add, cross, norm, scale, sub, type Vec3 } from "@/lib/linalg";
import { toThree } from "./Scene3D";

export function Arrow3D({
  from = [0, 0, 0],
  to,
  color,
  label,
  radius = 0.045,
}: {
  from?: Vec3;
  to: Vec3;
  color: string;
  label?: string;
  radius?: number;
}) {
  const geom = useMemo(() => {
    const start = new THREE.Vector3(...toThree(from));
    const end = new THREE.Vector3(...toThree(to));
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    if (len < 1e-4) return null;

    const headLen = Math.min(0.38, len * 0.35);
    const shaftLen = Math.max(0.001, len - headLen);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const shaftPos = start.clone().add(dir.clone().normalize().multiplyScalar(shaftLen / 2));
    const headPos = start.clone().add(dir.clone().normalize().multiplyScalar(shaftLen + headLen / 2));
    const labelPos = end.clone().add(dir.clone().normalize().multiplyScalar(0.32));

    return { quat, shaftPos, shaftLen, headPos, headLen, labelPos };
  }, [from, to]);

  if (!geom) return null;

  return (
    <group>
      <mesh position={geom.shaftPos} quaternion={geom.quat}>
        <cylinderGeometry args={[radius, radius, geom.shaftLen, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={geom.headPos} quaternion={geom.quat}>
        <coneGeometry args={[radius * 2.7, geom.headLen, 14]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {label && (
        <Html position={geom.labelPos} center>
          <span className="html-label" style={{ color }}>
            {label}
          </span>
        </Html>
      )}
    </group>
  );
}

export function Point3D({
  pos,
  color,
  radius = 0.13,
  label,
}: {
  pos: Vec3;
  color: string;
  radius?: number;
  label?: string;
}) {
  const p = useMemo(() => toThree(pos), [pos]);
  return (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[radius, 18, 18]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {label && (
        <Html position={[0, radius + 0.25, 0]} center>
          <span className="html-label" style={{ color }}>
            {label}
          </span>
        </Html>
      )}
    </group>
  );
}

export function Segment3D({
  a,
  b,
  color,
  lineWidth = 2,
  dashed = false,
}: {
  a: Vec3;
  b: Vec3;
  color: string;
  lineWidth?: number;
  dashed?: boolean;
}) {
  const pts = useMemo(() => [toThree(a), toThree(b)], [a, b]);
  return <Line points={pts} color={color} lineWidth={lineWidth} dashed={dashed} dashSize={0.22} gapSize={0.14} />;
}

export function InfiniteLine3D({
  point,
  dir,
  color,
  span = 8,
  lineWidth = 2.2,
  dashed = false,
}: {
  point: Vec3;
  dir: Vec3;
  color: string;
  span?: number;
  lineWidth?: number;
  dashed?: boolean;
}) {
  const pts = useMemo(() => {
    const n = norm(dir);
    if (n < 1e-6) return null;
    const u = scale(span / n, dir);
    return [toThree(sub(point, u)), toThree(add(point, u))];
  }, [point, dir, span]);

  if (!pts) return null;
  return <Line points={pts} color={color} lineWidth={lineWidth} dashed={dashed} dashSize={0.25} gapSize={0.15} />;
}

/** Semi-transparent rectangular plane patch passing through `point` with given `normal`. */
export function PlanePatch3D({
  point,
  normal,
  color,
  size = 7,
  opacity = 0.28,
}: {
  point: Vec3;
  normal: Vec3;
  color: string;
  size?: number;
  opacity?: number;
}) {
  const transform = useMemo(() => {
    const n = new THREE.Vector3(...toThree(normal));
    if (n.length() < 1e-6) return null;
    n.normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    return { pos: toThree(point), quat };
  }, [point, normal]);

  if (!transform) return null;
  return (
    <mesh position={transform.pos} quaternion={transform.quat}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** Shaded parallelogram spanned by u and v from `origin`. */
export function Parallelogram3D({
  origin = [0, 0, 0],
  u,
  v,
  color,
  opacity = 0.3,
}: {
  origin?: Vec3;
  u: Vec3;
  v: Vec3;
  color: string;
  opacity?: number;
}) {
  const { geom, outline } = useMemo(() => {
    const p0 = toThree(origin);
    const p1 = toThree(add(origin, u));
    const p2 = toThree(add(add(origin, u), v));
    const p3 = toThree(add(origin, v));

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...p0, ...p1, ...p2, ...p0, ...p2, ...p3], 3));
    g.computeVertexNormals();
    return { geom: g, outline: [p0, p1, p2, p3, p0] as [number, number, number][] };
  }, [origin, u, v]);

  return (
    <group>
      <mesh geometry={geom}>
        <meshStandardMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={outline} color={color} lineWidth={1.2} transparent opacity={0.75} />
    </group>
  );
}

/** Shaded triangle with vertices p1, p2, p3. */
export function Triangle3D({
  p1,
  p2,
  p3,
  color,
  opacity = 0.35,
}: {
  p1: Vec3;
  p2: Vec3;
  p3: Vec3;
  color: string;
  opacity?: number;
}) {
  const { geom, outline } = useMemo(() => {
    const a = toThree(p1);
    const b = toThree(p2);
    const c = toThree(p3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
    g.computeVertexNormals();
    return { geom: g, outline: [a, b, c, a] as [number, number, number][] };
  }, [p1, p2, p3]);

  return (
    <group>
      <mesh geometry={geom}>
        <meshStandardMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={outline} color={color} lineWidth={2} />
    </group>
  );
}

/** 3D parallelepiped spanned by u, v, w from the origin. */
export function Parallelepiped3D({
  u,
  v,
  w,
  color,
  opacity = 0.2,
}: {
  u: Vec3;
  v: Vec3;
  w: Vec3;
  color: string;
  opacity?: number;
}) {
  const faces = useMemo(
    () => [
      { o: [0, 0, 0] as Vec3, a: u, b: v },
      { o: w, a: u, b: v },
      { o: [0, 0, 0] as Vec3, a: u, b: w },
      { o: v, a: u, b: w },
      { o: [0, 0, 0] as Vec3, a: v, b: w },
      { o: u, a: v, b: w },
    ],
    [u, v, w],
  );
  return (
    <group>
      {faces.map((f, i) => (
        <Parallelogram3D key={i} origin={f.o} u={f.a} v={f.b} color={color} opacity={opacity} />
      ))}
    </group>
  );
}

/** Wireframe cube from (0,0,0) to (side, side, side) in the first octant. */
export function WireCube3D({ side = 3, color = "#94a3b8" }: { side?: number; color?: string }) {
  const edges = useMemo(() => {
    const s = side;
    const v: Vec3[] = [
      [0, 0, 0],
      [s, 0, 0],
      [s, s, 0],
      [0, s, 0],
      [0, 0, s],
      [s, 0, s],
      [s, s, s],
      [0, s, s],
    ];
    const pairs: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    return pairs.map(([i, j]) => [toThree(v[i]), toThree(v[j])] as [[number, number, number], [number, number, number]]);
  }, [side]);

  return (
    <group>
      {edges.map((pts, i) => (
        <Line key={i} points={pts} color={color} lineWidth={1.3} transparent opacity={0.75} />
      ))}
    </group>
  );
}

/** Small 3D angle arc between nonzero u and v at the origin. */
export function AngleArc3D({
  u,
  v,
  radius = 1.1,
  color,
  label,
}: {
  u: Vec3;
  v: Vec3;
  radius?: number;
  color: string;
  label?: string;
}) {
  const data = useMemo(() => {
    const nu = norm(u);
    const nv = norm(v);
    if (nu < 1e-6 || nv < 1e-6) return null;
    const e1 = scale(1 / nu, u);
    const e2Raw = scale(1 / nv, v);
    const axis = cross(e1, e2Raw);
    if (norm(axis) < 1e-6) return null;

    const a = new THREE.Vector3(...toThree(e1));
    const b = new THREE.Vector3(...toThree(e2Raw));
    const theta = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    const rotAxis = new THREE.Vector3().crossVectors(a, b).normalize();
    const steps = 20;
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const p = a.clone().applyAxisAngle(rotAxis, (theta * i) / steps).multiplyScalar(radius);
      pts.push([p.x, p.y, p.z]);
    }
    const mid = a.clone().applyAxisAngle(rotAxis, theta / 2).multiplyScalar(radius + 0.35);
    return { pts, mid: [mid.x, mid.y, mid.z] as [number, number, number] };
  }, [u, v, radius]);

  if (!data) return null;
  return (
    <group>
      <Line points={data.pts} color={color} lineWidth={2.2} />
      {label && (
        <Html position={data.mid} center>
          <span className="html-label text-[11px]" style={{ color }}>
            {label}
          </span>
        </Html>
      )}
    </group>
  );
}
