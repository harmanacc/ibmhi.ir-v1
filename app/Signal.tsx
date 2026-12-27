"use client";
import { useEffect, useRef, useState } from "react";

// Synthetic traces, with a slow envelope and shorter oscillations within each burst.
const bands = [
  { name: "دلتا", symbol: "δ", cycles: 7 },
  { name: "تتا", symbol: "θ", cycles: 10 },
  { name: "آلفا", symbol: "α", cycles: 13.7 },
  { name: "بتا", symbol: "β", cycles: 23 },
];
export default function Signal() {
  const [band, setBand] = useState(2);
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
      const trace = ctx.createLinearGradient(0, 0, w, 0);
      trace.addColorStop(0, "#168968");
      trace.addColorStop(0.32, "#00a788");
      trace.addColorStop(0.71, "#00785b");
      trace.addColorStop(1, "#83b641");
      const marker = focus >= 0 ? focus : progress * 1.4 - 0.2;
      let point = -1;
      ctx.fillStyle = "#59907f40";
      for (let x = 0; x < w; x += 12) {
        const tick = x % 120 === 0 ? 12 : x % 60 === 0 ? 7 : 3;
        ctx.fillRect(x, h * 0.5 - tick * 0.5, 1, tick);
      }
      for (let j = 0; j < count; j++) {
        const v = j / (count - 1),
          a = v - 0.5;
        ctx.beginPath();
        for (let x = 0; x <= w + 2; x += 1.5) {
          const u = x / w,
            t = u * bands[band].cycles;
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
          if (j === Math.floor(count * 0.58) && Math.abs(x - marker * w) < 0.8)
            point = y;
        }
        ctx.strokeStyle = trace;
        ctx.globalAlpha =
          j === Math.floor(count * 0.58)
            ? 1
            : 0.14 + 0.52 * Math.sin(v * Math.PI) ** 3;
        ctx.lineWidth = j === Math.floor(count * 0.58) ? 1.8 : 0.85;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (point >= 0 && marker >= 0 && marker <= 1) {
        ctx.fillStyle = "#006a50";
        ctx.beginPath();
        ctx.arc(marker * w, point, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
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
  }, [band]);
  return (
    <figure className="waves">
      <canvas ref={ref} className="signal" aria-hidden />
      <figcaption>
        <span>نمایش ریتم‌های مغزی</span>
        <div role="group" aria-label="انتخاب ریتم نمایشی">
          {bands.map(({ name, symbol }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === band}
              onClick={() => setBand(i)}
            >
              <i aria-hidden>{symbol}</i>
              {name}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
