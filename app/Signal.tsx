"use client";
import { useEffect, useRef, useState } from "react";

const bands = [
  ["دلتا", "δ", "۰٫۵ تا ۴", 2],
  ["تتا", "θ", "۴ تا ۸", 3],
  ["آلفا", "α", "۸ تا ۱۳", 5],
  ["بتا", "β", "۱۳ تا ۳۰", 9],
] as const;

export default function Signal() {
  const [band, choose] = useState(2),
    [playing, toggle] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null),
    clock = useRef(0);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => toggle(!motion.matches);
    change();
    motion.addEventListener("change", change);
    return () => motion.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      visible = false,
      focus = -1;
    const cycles = bands[band][3];
    function draw() {
      const t = clock.current,
        mobile = w < 760;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#116e5624";
      for (let x = (w / 2) % 16; x < w; x += 16)
        for (let y = (h * 0.69) % 16; y < h; y += 16) {
          if (Math.abs(x / w - 0.5) > 0.37 || y > h * 0.55)
            ctx.fillRect(x, y, 1.2, 1.2);
        }
      // Each line runs through both folds and a variable-frequency central spindle.
      const count = mobile ? 62 : 106;
      ctx.save();
      ctx.scale(w / 1440, h / 500);
      for (let j = 0; j < count; j++) {
        const v = j / (count - 1),
          a = v - 0.5,
          phase = t + v * 3.2;
        const sway = Math.sin(phase) * 21;
        const height = (x: number) => {
          const u = (x - 420) / 600;
          const pulse = Math.sin(u * Math.PI) ** 2;
          const scan =
            focus < 0 ? 0 : Math.exp(-(((x / 1440 - focus) * 10) ** 2));
          return (
            345 +
            a * 22 +
            pulse *
              (36 + scan * 40) *
              Math.sin(u * Math.PI * 2 * cycles + v * 4 - t * 1.4) +
            12 * Math.sin(u * 8 + v * 4 + t * 0.5)
          );
        };
        ctx.beginPath();
        ctx.moveTo(-30, 235 + a * 320 + sway);
        ctx.bezierCurveTo(
          145 - 130 * v,
          -35 + v * 545 + sway,
          104 + 120 * v,
          636 - 480 * v,
          245,
          310 + 50 * a,
        );
        ctx.bezierCurveTo(
          365,
          4 + v * 550 + sway,
          367,
          345 + 22 * a - 12 * Math.sin(v * 4 + t * 0.5),
          420,
          height(420),
        );
        for (let x = 423; x <= 1020; x += 3) ctx.lineTo(x, height(x));
        ctx.bezierCurveTo(
          1073,
          345 + 22 * a + 21 * Math.sin(8 + v * 4 + t * 0.5),
          1080 + 100 * v,
          108 + v * 460 + sway,
          1200,
          302 + 70 * a,
        );
        ctx.bezierCurveTo(
          1330 - 75 * v,
          80 - 135 * v + sway,
          1300 + 130 * v,
          630 - 635 * v,
          1470,
          240 + 425 * a - sway,
        );
        ctx.strokeStyle =
          v < 0.19
            ? "#97c740"
            : v < 0.36
              ? "#0bb88b"
              : v < 0.72
                ? "#008066"
                : "#064e47";
        ctx.globalAlpha = 0.38 + 0.46 * Math.sin(Math.PI * v) ** 0.6;
        ctx.lineWidth = (mobile ? 2.1 : 1.06) * (j % 13 === 0 ? 1.55 : 1);
        ctx.stroke();
      }
      ctx.restore();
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
    function play(now: number) {
      if (now - last >= 40) {
        clock.current += Math.min(now - last, 64) * 0.00066;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(play);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(c);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && playing) frame = requestAnimationFrame(play);
    });
    viewport.observe(c);
    c.onpointermove = (e) => {
      if (playing) focus = e.offsetX / w;
    };
    c.onpointerleave = () => {
      focus = -1;
    };
    return () => {
      cancelAnimationFrame(frame);
      viewport.disconnect();
      observer.disconnect();
      c.onpointermove = c.onpointerleave = null;
    };
  }, [band, playing]);
  return (
    <figure className="waves">
      <canvas ref={ref} className="signal" aria-hidden />
      <figcaption className="wrap">
        <span>ریتم‌های مغزی</span>
        <div role="group" aria-label="انتخاب ریتم نمایشی">
          {bands.map(([name, symbol], i) => (
            <button
              key={name}
              aria-pressed={band === i}
              onClick={() => choose(i)}
            >
              <i aria-hidden>{symbol}</i>
              {name}
            </button>
          ))}
        </div>
        <output>{bands[band][2]} هرتز</output>
        <button
          className="play"
          aria-label={playing ? "توقف حرکت" : "پخش حرکت"}
          onClick={() => toggle(!playing)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path
              d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M3 1l11 7-11 7z"}
            />
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}
