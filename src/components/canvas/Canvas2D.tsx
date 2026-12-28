"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Vec2 } from "@/lib/linalg";
import { usePalette, type Palette } from "@/lib/theme";

export interface DragHandle {
 readonly id: string;
 readonly pos: Vec2;
 readonly color: string;
 readonly label?: string;
}

export interface CanvasDrawApi {
 readonly ctx: CanvasRenderingContext2D;
 readonly width: number;
 readonly height: number;
 readonly scale: number;
 readonly palette: Palette;
 readonly toPx: (p: Vec2) => [number, number];
 readonly toWorld: (px: number, py: number) => Vec2;
 readonly drawGrid: () => void;
 readonly drawArrow: (from: Vec2, to: Vec2, color: string, opts?: { width?: number; dashed?: boolean; label?: string; labelOffset?: Vec2 }) => void;
 readonly drawSegment: (a: Vec2, b: Vec2, color: string, opts?: { width?: number; dashed?: boolean }) => void;
 readonly drawInfiniteLine: (point: Vec2, dir: Vec2, color: string, opts?: { width?: number; dashed?: boolean }) => void;
 readonly drawPolygon: (pts: readonly Vec2[], fill: string, stroke?: string) => void;
 readonly drawPoint: (p: Vec2, color: string, opts?: { radius?: number; label?: string; ring?: boolean }) => void;
 readonly drawAngleArc: (center: Vec2, u: Vec2, v: Vec2, color: string, opts?: { radius?: number; label?: string }) => void;
 readonly drawRightAngle: (vertex: Vec2, dirA: Vec2, dirB: Vec2, color: string, size?: number) => void;
 readonly drawLabel: (p: Vec2, text: string, color: string, offsetPx?: [number, number]) => void;
}

export function Canvas2D({
 range = 6,
 handles = [],
 snap = false,
 snapStep = 0.5,
 onDrag,
 draw,
 className = "h-[380px] w-full",
}: {
 range?: number;
 handles?: readonly DragHandle[];
 snap?: boolean;
 snapStep?: number;
 onDrag?: (id: string, pos: Vec2) => void;
 draw: (api: CanvasDrawApi) => void;
 className?: string;
}) {
 const containerRef = useRef<HTMLDivElement>(null);
 const canvasRef = useRef<HTMLCanvasElement>(null);
 const [size, setSize] = useState({ width: 520, height: 380 });
 const [activeId, setActiveId] = useState<string | null>(null);
 const [hoverId, setHoverId] = useState<string | null>(null);
 const palette = usePalette();

 useEffect(() => {
  const el = containerRef.current;
  if (!el) return;
  const ro = new ResizeObserver((entries) => {
   const rect = entries[0]?.contentRect;
   if (rect && rect.width > 10 && rect.height > 10) {
    setSize({ width: Math.round(rect.width), height: Math.round(rect.height) });
   }
  });
  ro.observe(el);
  return () => ro.disconnect();
 }, []);

 const scale = Math.min(size.width, size.height) / (2 * range);
 const cx = size.width / 2;
 const cy = size.height / 2;

 const toPx = (p: Vec2): [number, number] => [cx + p[0] * scale, cy - p[1] * scale];
 const toWorld = (px: number, py: number): Vec2 => [(px - cx) / scale, (cy - py) / scale];

 useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size.width * dpr);
  canvas.height = Math.round(size.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Clear background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, size.width, size.height);

  const drawGrid = () => {
   const maxX = Math.ceil(size.width / (2 * scale)) + 1;
   const maxY = Math.ceil(size.height / (2 * scale)) + 1;

   ctx.lineWidth = 1;
   for (let x = -maxX; x <= maxX; x++) {
    const [px] = toPx([x, 0]);
    ctx.strokeStyle = x % 2 === 0 ? palette.gridMajor : palette.grid;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, size.height);
    ctx.stroke();
   }
   for (let y = -maxY; y <= maxY; y++) {
    const [, py] = toPx([0, y]);
    ctx.strokeStyle = y % 2 === 0 ? palette.gridMajor : palette.grid;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(size.width, py);
    ctx.stroke();
   }

   // Axes
   ctx.strokeStyle = palette.axis;
   ctx.lineWidth = 1.5;
   ctx.beginPath();
   ctx.moveTo(0, cy);
   ctx.lineTo(size.width, cy);
   ctx.moveTo(cx, 0);
   ctx.lineTo(cx, size.height);
   ctx.stroke();

   // Axis ticks
   ctx.fillStyle = palette.muted;
   ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
   ctx.textAlign = "center";
   ctx.textBaseline = "top";
   const tickStep = range > 8 ? 2 : 1;
   for (let x = -maxX; x <= maxX; x += tickStep) {
    if (x === 0) continue;
    const [px] = toPx([x, 0]);
    ctx.fillText(String(x), px, cy + 4);
   }
   ctx.textAlign = "right";
   ctx.textBaseline = "middle";
   for (let y = -maxY; y <= maxY; y += tickStep) {
    if (y === 0) continue;
    const [, py] = toPx([0, y]);
    ctx.fillText(String(y), cx - 5, py);
   }

   // Axis labels
   ctx.font = "italic 600 12px Georgia, serif";
   ctx.fillStyle = palette.axis;
   ctx.textAlign = "right";
   ctx.textBaseline = "bottom";
   ctx.fillText("x", size.width - 8, cy - 6);
   ctx.textAlign = "left";
   ctx.textBaseline = "top";
   ctx.fillText("y", cx + 8, 6);
  };

  const drawLabel = (p: Vec2, text: string, color: string, offsetPx: [number, number] = [10, -10]) => {
   const [px, py] = toPx(p);
   ctx.save();
   ctx.font = "600 13px system-ui, -apple-system, sans-serif";
   ctx.textAlign = "left";
   ctx.textBaseline = "middle";
   ctx.lineWidth = 3.5;
   ctx.strokeStyle = palette.bg;
   ctx.strokeText(text, px + offsetPx[0], py + offsetPx[1]);
   ctx.fillStyle = color;
   ctx.fillText(text, px + offsetPx[0], py + offsetPx[1]);
   ctx.restore();
  };

  const drawSegment = (a: Vec2, b: Vec2, color: string, opts?: { width?: number; dashed?: boolean }) => {
   const [x1, y1] = toPx(a);
   const [x2, y2] = toPx(b);
   ctx.save();
   ctx.strokeStyle = color;
   ctx.lineWidth = opts?.width ?? 1.75;
   if (opts?.dashed) ctx.setLineDash([5, 5]);
   ctx.beginPath();
   ctx.moveTo(x1, y1);
   ctx.lineTo(x2, y2);
   ctx.stroke();
   ctx.restore();
  };

  const drawInfiniteLine = (point: Vec2, dir: Vec2, color: string, opts?: { width?: number; dashed?: boolean }) => {
   const len = Math.hypot(dir[0], dir[1]);
   if (len < 1e-9) return;
   const ux = dir[0] / len;
   const uy = dir[1] / len;
   const span = range * 4;
   drawSegment([point[0] - ux * span, point[1] - uy * span], [point[0] + ux * span, point[1] + uy * span], color, opts);
  };

  const drawArrow = (
   from: Vec2,
   to: Vec2,
   color: string,
   opts?: { width?: number; dashed?: boolean; label?: string; labelOffset?: Vec2 },
  ) => {
   const [x1, y1] = toPx(from);
   const [x2, y2] = toPx(to);
   const dx = x2 - x1;
   const dy = y2 - y1;
   const dist = Math.hypot(dx, dy);
   if (dist < 1) return;

   const headLen = Math.min(11, dist * 0.45);
   const angle = Math.atan2(dy, dx);
   const endX = x2 - Math.cos(angle) * (headLen * 0.7);
   const endY = y2 - Math.sin(angle) * (headLen * 0.7);

   ctx.save();
   ctx.strokeStyle = color;
   ctx.fillStyle = color;
   ctx.lineWidth = opts?.width ?? 2.5;
   ctx.lineCap = "round";
   if (opts?.dashed) ctx.setLineDash([6, 5]);
   ctx.beginPath();
   ctx.moveTo(x1, y1);
   ctx.lineTo(endX, endY);
   ctx.stroke();

   ctx.setLineDash([]);
   ctx.beginPath();
   ctx.moveTo(x2, y2);
   ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
   ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
   ctx.closePath();
   ctx.fill();
   ctx.restore();

   if (opts?.label) {
    const mid: Vec2 = [
     (from[0] + to[0]) / 2 + (opts.labelOffset?.[0] ?? 0),
     (from[1] + to[1]) / 2 + (opts.labelOffset?.[1] ?? 0),
    ];
    drawLabel(mid, opts.label, color, [8, -8]);
   }
  };

  const drawPolygon = (pts: readonly Vec2[], fill: string, stroke?: string) => {
   if (pts.length < 3) return;
   ctx.save();
   ctx.beginPath();
   pts.forEach((p, idx) => {
    const [px, py] = toPx(p);
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
   });
   ctx.closePath();
   ctx.fillStyle = fill;
   ctx.fill();
   if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
   }
   ctx.restore();
  };

  const drawPoint = (p: Vec2, color: string, opts?: { radius?: number; label?: string; ring?: boolean }) => {
   const [px, py] = toPx(p);
   const r = opts?.radius ?? 5;
   ctx.save();
   if (opts?.ring) {
    ctx.beginPath();
    ctx.arc(px, py, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = `${color}28`;
    ctx.fill();
   }
   ctx.beginPath();
   ctx.arc(px, py, r, 0, Math.PI * 2);
   ctx.fillStyle = color;
   ctx.fill();
   ctx.strokeStyle = palette.bg;
   ctx.lineWidth = 2;
   ctx.stroke();
   ctx.restore();
   if (opts?.label) drawLabel(p, opts.label, color, [9, -9]);
  };

  const drawAngleArc = (center: Vec2, u: Vec2, v: Vec2, color: string, opts?: { radius?: number; label?: string }) => {
   const lu = Math.hypot(u[0], u[1]);
   const lv = Math.hypot(v[0], v[1]);
   if (lu < 1e-6 || lv < 1e-6) return;
   const [px, py] = toPx(center);
   // Canvas Y is downward so negate y
   const a1 = Math.atan2(-u[1], u[0]);
   const a2 = Math.atan2(-v[1], v[0]);
   let diff = a2 - a1;
   while (diff > Math.PI) diff -= Math.PI * 2;
   while (diff < -Math.PI) diff += Math.PI * 2;

   const r = (opts?.radius ?? 0.9) * scale;
   ctx.save();
   ctx.strokeStyle = color;
   ctx.lineWidth = 2;
   ctx.beginPath();
   ctx.arc(px, py, r, a1, a1 + diff, diff < 0);
   ctx.stroke();

   if (opts?.label) {
    const midAngle = a1 + diff / 2;
    const lx = px + (r + 14) * Math.cos(midAngle);
    const ly = py + (r + 14) * Math.sin(midAngle);
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(opts.label, lx, ly);
   }
   ctx.restore();
  };

  const drawRightAngle = (vertex: Vec2, dirA: Vec2, dirB: Vec2, color: string, sizeWorld = 0.32) => {
   const la = Math.hypot(dirA[0], dirA[1]);
   const lb = Math.hypot(dirB[0], dirB[1]);
   if (la < 1e-6 || lb < 1e-6) return;
   const ua: Vec2 = [(dirA[0] / la) * sizeWorld, (dirA[1] / la) * sizeWorld];
   const ub: Vec2 = [(dirB[0] / lb) * sizeWorld, (dirB[1] / lb) * sizeWorld];
   const p1: Vec2 = [vertex[0] + ua[0], vertex[1] + ua[1]];
   const p2: Vec2 = [p1[0] + ub[0], p1[1] + ub[1]];
   const p3: Vec2 = [vertex[0] + ub[0], vertex[1] + ub[1]];
   ctx.save();
   ctx.strokeStyle = color;
   ctx.lineWidth = 1.5;
   ctx.beginPath();
   const [x1, y1] = toPx(p1);
   const [x2, y2] = toPx(p2);
   const [x3, y3] = toPx(p3);
   ctx.moveTo(x1, y1);
   ctx.lineTo(x2, y2);
   ctx.lineTo(x3, y3);
   ctx.stroke();
   ctx.restore();
  };

  draw({
   ctx,
   width: size.width,
   height: size.height,
   scale,
   palette,
   toPx,
   toWorld,
   drawGrid,
   drawArrow,
   drawSegment,
   drawInfiniteLine,
   drawPolygon,
   drawPoint,
   drawAngleArc,
   drawRightAngle,
   drawLabel,
  });

  // Draw interactive drag handles on top
  for (const h of handles) {
   const isHot = h.id === activeId || h.id === hoverId;
   drawPoint(h.pos, h.color, { radius: isHot ? 7 : 5.5, ring: true });
  }
 });

 const getLocalPos = (e: ReactPointerEvent<HTMLCanvasElement>): [number, number] => {
  const rect = e.currentTarget.getBoundingClientRect();
  return [e.clientX - rect.left, e.clientY - rect.top];
 };

 const findHit = (px: number, py: number): string | null => {
  let best: string | null = null;
  let bestDist = 20;
  for (const h of handles) {
   const [hx, hy] = toPx(h.pos);
   const d = Math.hypot(px - hx, py - hy);
   if (d < bestDist) {
    bestDist = d;
    best = h.id;
   }
  }
  return best;
 };

 const clampAndSnap = (w: Vec2): Vec2 => {
  const limit = range - 0.2;
  let x = Math.max(-limit, Math.min(limit, w[0]));
  let y = Math.max(-limit, Math.min(limit, w[1]));
  if (snap) {
   x = Math.round(x / snapStep) * snapStep;
   y = Math.round(y / snapStep) * snapStep;
  } else {
   x = Math.round(x * 20) / 20;
   y = Math.round(y * 20) / 20;
  }
  return [x, y];
 };

 const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
  if (!onDrag || handles.length === 0) return;
  const [px, py] = getLocalPos(e);
  const hit = findHit(px, py);
  if (hit) {
   e.currentTarget.setPointerCapture(e.pointerId);
   setActiveId(hit);
  }
 };

 const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
  const [px, py] = getLocalPos(e);
  if (activeId && onDrag) {
   onDrag(activeId, clampAndSnap(toWorld(px, py)));
   return;
  }
  if (handles.length > 0) setHoverId(findHit(px, py));
 };

 const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
  if (activeId) {
   if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
   setActiveId(null);
  }
 };

 return (
  <div
   ref={containerRef}
   className={`relative overflow-hidden rounded-lg border border-[#E7E7E9] bg-white dark:border-[#2A2A2E] dark:bg-[#18181B] ${className}`}
  >
   <canvas
    ref={canvasRef}
    style={{ width: size.width, height: size.height, touchAction: "none" }}
    className={activeId ? "cursor-grabbing" : hoverId ? "cursor-grab" : "cursor-default"}
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={handlePointerUp}
    onPointerCancel={handlePointerUp}
   />
   <div className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#74747B]/30 bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1C1C1E] shadow-xs dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-[#74747B]">
    <span className="h-1.5 w-1.5 rounded-full bg-[#1C1C1E] dark:bg-[#74747B]" />
    2D Canvas
   </div>
   {handles.length > 0 && (
    <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border border-[#74747B]/30 bg-white px-2.5 py-0.5 font-sans text-[10px] font-semibold text-[#1C1C1E]/75 shadow-xs dark:border-[#2A2A2E] dark:bg-[#18181B] dark:text-slate-300">
     Drag vector tips{snap ? ` · snap ${snapStep}` : ""}
    </div>
   )}
  </div>
 );
}
