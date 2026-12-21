"use client";
import { useEffect, useRef } from "react";

// Parallel sections through a (2,3) torus knot, projected onto a single canvas.
type Point = [number, number, number];
const TAU = Math.PI * 2;
const cross = ([a, b, c]: Point, [d, e, f]: Point): Point => [
  b * f - c * e,
  c * d - a * f,
  a * e - b * d,
];
const unit = ([x, y, z]: Point): Point => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const center = (u: number): Point => [
  Math.sin(u) + 2 * Math.sin(2 * u),
  Math.cos(u) - 2 * Math.cos(2 * u),
  -1.04 * Math.sin(3 * u),
];
const count = 198;
// Keep the chord error of each ring below half a pixel at full resolution.
const segments = 44;
function mesh() {
  const points = [];
  for (let i = 0; i < count; i++) {
    const u = (i / count) * TAU;
    const centerline = center(u);
    const tangent = unit([
      Math.cos(u) + 4 * Math.cos(2 * u),
      -Math.sin(u) + 4 * Math.sin(2 * u),
      -3.12 * Math.cos(3 * u),
    ]);
    const axis = unit(cross(tangent, [0, 0, 1]));
    const normal = cross(tangent, axis);
    const ring: Point[] = [];
    for (let j = 0; j < segments; j++) {
      const v = (TAU * j) / segments;
      ring.push(centerline.map((p, k) =>
        p + .712 * (axis[k] * Math.cos(v) + normal[k] * Math.sin(v))) as Point);
    }
    points.push({ ring, centerline, tangent, index: i,
      m: [0, 0, 0] as Point, n: [0, 0, 0] as Point });
  }
  return points;
}
export default function Knot({ night }: { night: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const rings = mesh();
    const sorted = rings.slice();
    const point: Point = [0, 0, 0];
    const stage = canvas.closest<HTMLElement>(".floating-knot");
    // Each link lights a lobe. QQ gives all three a shared accent.
    const emphasis = [0, 0, 0];
    const accents = ["#52dcff", "#ff82b0", "#ffc872"];
    let selected = -1;
    const highlight = (e: Event) => {
      const link =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("[data-lobe]")
          : null;
      const next = link ? Number(link.dataset.lobe) : -1;
      if (next === selected) return;
      selected = next;
      if (reduced.matches) {
        emphasis.forEach((_, k) => {
          emphasis[k] = Number(k === selected || selected === 3);
        });
        paint(elapsed / 1000);
      }
    };
    let frame = 0,
      last = 0,
      active = true,
      elapsed = 0,
      targetX = 0,
      targetY = 0,
      dx = 0,
      dy = 0;
    const resize = () => {
      const w = Math.min(
        1540,
        Math.round(
          canvas.clientWidth * Math.min(2.15, devicePixelRatio * 1.55),
        ),
      );
      if (canvas.width !== w || canvas.height !== w) {
        canvas.width = w;
        canvas.height = w;
      }
    };
    function paint(t: number) {
      if (!ctx) return;
      const size = canvas.width,
        scale = size / 8.14;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(size * 0.5, size * 0.473);
      ctx.scale(scale, scale);
      const tilt = Number(stage?.style.getPropertyValue("--tilt") || 0);
      const perspective = 0.022 + Math.abs(tilt) * 0.014;
      const ax = 0.29 + Math.sin(t * 0.31) * 0.13 + dy + tilt * 0.38,
        ay = -0.25 + Math.cos(t * 0.37) * 0.19 + dx + tilt * 1.04,
        az = -0.39 + Math.sin(t * 0.245) * 0.2;
      const c = Math.cos(ax),
        s = Math.sin(ax),
        cy = Math.cos(ay),
        sy = Math.sin(ay),
        cz = Math.cos(az),
        sz = Math.sin(az);
      const rotate = ([x, y, z]: Point, result: Point) => {
        const y1 = c * y - s * z,
          z1 = s * y + c * z,
          x2 = cy * x + sy * z1;
        result[0] = cz * x2 - sz * y1;
        result[1] = sz * x2 + cz * y1;
        result[2] = cy * z1 - sy * x;
      };
      // A continuous inner tube is visible through the gaps between sections.
      ctx.beginPath();
      for (const { centerline, tangent, m, n } of rings) {
        rotate(centerline, m);
        rotate(tangent, n);
        const [x, y, z] = m;
        ctx.lineTo(x * (1 + perspective * z), y * (1 + perspective * z));
      }
      ctx.closePath();
      ctx.lineWidth = 1.05;
      ctx.strokeStyle = night ? "#3839aa" : "#202691";
      ctx.stroke();
      sorted.sort((a, b) => a.m[2] - b.m[2]);
      ctx.lineJoin = "round";
      for (const { ring, m, n, index } of sorted) {
        const [x, y, z] = m;
        const f = 1 + perspective * z;
        ctx.beginPath();
        for (const vertex of ring) {
          rotate(vertex, point);
          const depth = 1 + point[2] * perspective;
          ctx.lineTo(point[0] * depth, point[1] * depth);
        }
        ctx.closePath();
        const nx = n[0],
          ny = n[1],
          light = Math.min(1, Math.max(0, (z + 1.4) / 2.8));
        const g = ctx.createLinearGradient(
          x * f - 0.65,
          y * f - 0.43,
          x * f + 0.65,
          y * f + 0.43,
        );
        const alpha = night ? 0.85 : 0.95;
        g.addColorStop(0, night ? "#b19cff" : "#2444fb");
        g.addColorStop(0.24, night ? "#92b4ff" : "#426fff");
        g.addColorStop(0.5, night ? "#6772ff" : "#323ce6");
        g.addColorStop(0.76, night ? "#2c2499" : "#1a238e");
        g.addColorStop(1, night ? "#4f7cff" : "#3335da");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.fillStyle = "#0a084b";
        ctx.globalAlpha = (1 - light) * 0.37;
        ctx.fill();
        ctx.globalAlpha = 1;
        const group = Math.floor(index / (count / 3));
        const strength =
          emphasis[group] *
          Math.min(
            1,
            Math.sin(Math.PI * ((index % (count / 3)) / (count / 3))) * 1.6,
          );
        if (strength > 0.004) {
          ctx.globalAlpha = strength * 0.66;
          ctx.fillStyle = selected === 3 ? "#56c6ff" : accents[group];
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        const outline = ctx.createLinearGradient(
          x * f + ny * 0.72,
          y * f - nx * 0.72,
          x * f - ny * 0.72,
          y * f + nx * 0.72,
        );
        outline.addColorStop(0, night ? "#455cec" : "#141977");
        outline.addColorStop(0.25, "rgba(175,206,255," + alpha + ")");
        outline.addColorStop(0.48, night ? "#9dc8ff" : "#808ffb");
        outline.addColorStop(0.79, night ? "#3035ce" : "#0d1966");
        outline.addColorStop(1, night ? "#718dff" : "#2330ba");
        ctx.lineWidth = 0.013;
        ctx.strokeStyle = outline;
        ctx.stroke();
      }
      ctx.restore();
    }
    function tick(now: number) {
      if (!active || reduced.matches || document.hidden) return;
      // Follow the display refresh rate. Express easing in time so mouse and
      // link responses stay consistent on both 60 Hz and high-refresh screens.
      const dt = Math.max(0, Math.min(60, now - last));
      last = now;
      const backdrop = Number(stage?.style.getPropertyValue("--backdrop") || 0);
      elapsed += dt * (1 - 0.78 * backdrop);
      const follow = 1 - Math.exp(-dt / 285);
      const glow = 1 - Math.exp(-dt / 115);
      dx += (targetX * (1 - backdrop) - dx) * follow;
      dy += (targetY * (1 - backdrop) - dy) * follow;
      for (let k = 0; k < 3; k++)
        emphasis[k] += (Number(k === selected || selected === 3) - emphasis[k]) * glow;
      paint(elapsed / 1000);
      frame = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(frame);
      if (!active || document.hidden) return;
      resize();
      last = performance.now();
      paint(elapsed / 1000);
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = (e.clientX / innerWidth - 0.5) * 0.54;
      targetY = (0.5 - e.clientY / innerHeight) * 0.45;
    };
    const observer = new IntersectionObserver(([item]) => {
      if (active === item.isIntersecting) return;
      active = item.isIntersecting;
      restart();
    });
    observer.observe(canvas);
    window.addEventListener("pointerover", highlight);
    window.addEventListener("focusin", highlight);
    const bounds = new ResizeObserver(restart);
    bounds.observe(canvas);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointerover", highlight);
      window.removeEventListener("focusin", highlight);
      bounds.disconnect();
      document.removeEventListener("visibilitychange", restart);
      window.removeEventListener("pointermove", move);
      reduced.removeEventListener("change", restart);
    };
  }, [night]);
  return (
    <canvas
      className="knot"
      width={600}
      height={600}
      ref={ref}
      aria-hidden="true"
    />
  );
}
