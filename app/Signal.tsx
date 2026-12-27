"use client";
import { useEffect, useRef } from "react";

// Synthetic traces, with a slow envelope and shorter oscillations within each burst.
export default function Signal() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      w = 0,
      h = 0,
      focus = -2,
      progress = reduce.matches ? 1 : 0,
      last = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const count = w < 580 ? 26 : 44;
      for (let j = 0; j < count; j++) {
        const v = j / (count - 1),
          a = v - 0.5;
        ctx.beginPath();
        for (let x = 0; x <= w + 2; x += 1.5) {
          const u = x / w,
            t = u * 13.7;
          const bell = (center: number, spread: number) =>
            Math.exp(-(((u - center) / spread) ** 2));
          const burst =
            0.82 * bell(0.16, 0.105) +
            0.38 * bell(0.38, 0.068) +
            0.76 * bell(0.72, 0.09) +
            0.37 * bell(0.92, 0.05);
          const scan = bell(progress * 1.4 - 0.2, 0.1) + bell(focus, 0.09);
          const phase =
            2.2 * t + v * 2.9 + 0.3 * Math.sin(t * 2.6 + v * 2) + scan * 0.38;
          const signal =
            Math.sin(phase) +
            0.26 * Math.sin(phase * 2.24 + v * 3) +
            0.11 * Math.cos(phase * 3.65 - v * 6);
          const bias =
            a * (0.26 + 0.25 * Math.cos(t * 1.6 + v * 1.8)) +
            0.07 * Math.sin(1.3 * t + v * 6);
          const y =
            h *
            (0.5 +
              0.72 *
                (bias + (0.062 + burst * 0.31 + scan * 0.048) * signal * 0.87));
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          j === Math.floor(count * 0.58)
            ? "#008064"
            : `rgba(0,${128 + Math.round(36 * v)},${94 + Math.round(36 * v)},${0.16 + 0.48 * Math.pow(Math.sin(v * Math.PI), 3)})`;
        ctx.lineWidth = j === Math.floor(count * 0.58) ? 1.6 : 0.8;
        ctx.stroke();
      }
    }
    function resize() {
      const s = Math.min(devicePixelRatio, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * s;
      c.height = h * s;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      draw();
    }
    function play(t: number) {
      if (!last) last = t;
      progress = Math.min(1, (t - last) / 3200);
      draw();
      if (progress < 1) frame = requestAnimationFrame(play);
    }
    function move(e: PointerEvent) {
      if (!reduce.matches) {
        focus = e.offsetX / w;
        draw();
      }
    }
    function leave() {
      focus = -2;
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(c);
    if (!reduce.matches) frame = requestAnimationFrame(play);
    c.onpointermove = move;
    c.onpointerleave = leave;
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      c.onpointermove = c.onpointerleave = null;
    };
  }, []);
  return <canvas ref={ref} className="signal" aria-hidden />;
}
