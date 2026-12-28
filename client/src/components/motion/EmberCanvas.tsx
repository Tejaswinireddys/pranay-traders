import { useEffect, useRef, useState } from "react";
import { createQuad, loadImage, NOISE_GLSL } from "./gl";

// Relights the glowing parts of a real photo: the coals catch on load, breathe,
// and flare where the pointer passes, as if someone were fanning them.
const FRAGMENT = `${NOISE_GLSL}
varying vec2 v;
uniform sampler2D uImage;
uniform vec2 uRes; uniform vec2 uPointer;
uniform float uTime, uIgnite, uFan, uImageAspect;
void main(){
  float aspect = uRes.x / uRes.y;
  // Wide screens: cover. Tall screens: anchor the coals to the lower part.
  vec2 uv = v; float fade = 1.0;
  if (aspect > 1.0) {
    float k = uImageAspect / aspect;
    if (k > 1.0) uv.x = 0.5 + (v.x - 0.5) / k; else uv.y = v.y * k;
  } else {
    float h = 0.66;
    uv.y = v.y / h;
    uv.x = 0.42 + (v.x - 0.5) * aspect / (uImageAspect * h);
    fade = 1.0 - smoothstep(0.62, 1.0, uv.y);
  }
  float rise = smoothstep(0.15, 0.7, uv.y) * uIgnite;
  uv += (vec2(noise(vec2(uv.x * 14.0, uv.y * 9.0 - uTime * 1.1)), noise(vec2(uv.x * 11.0 + 40.0, uv.y * 8.0 - uTime))) - 0.5) * 0.0045 * rise;
  vec3 c = texture2D(uImage, uv).rgb;
  float hot = smoothstep(0.10, 0.50, c.r - c.b);
  float luma = dot(c, vec3(0.3, 0.55, 0.15));
  float lit = smoothstep(0.0, 0.22, uIgnite * 1.25 - fbm(uv * vec2(4.5, 3.0)) - uv.y * 0.12);
  float breath = 0.62 + 0.85 * noise(uv * vec2(6.0, 5.0) + vec2(uTime * 0.13, -uTime * 0.32));
  vec2 d = (v - uPointer) * vec2(aspect, 1.0);
  float gust = exp(-dot(d, d) * 14.0) * uFan;
  vec3 cold = vec3(luma) * vec3(0.50, 0.47, 0.46);
  vec3 fire = c * (breath + gust * 1.5) + vec3(1.0, 0.36, 0.06) * hot * gust * 0.35;
  vec3 color = mix(mix(cold, c * 0.95, lit), mix(cold, fire, lit), hot);
  color = mix(vec3(0.035, 0.028, 0.024), color, fade);
  gl_FragColor = vec4(color, 1.0);
}`;

interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number }

export function EmberCanvas({ src, paused }: { src: string; paused: boolean }) {
  const fireRef = useRef<HTMLCanvasElement>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const wakeRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) wakeRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = fireRef.current!;
    const sparkCanvas = sparkRef.current!;
    const ctx = sparkCanvas.getContext("2d");
    const quad = createQuad(canvas, FRAGMENT);
    if (!quad || !ctx) return;

    let frame = 0;
    let visible = true;
    let loaded = false;
    let dead = false;
    let last = 0;
    let time = 0;
    let fan = 0;
    let fanTarget = 0;
    const pointer = { x: 0.6, y: 0.3 };
    const sparks: Spark[] = [];

    const drawSparks = (dt: number) => {
      const w = sparkCanvas.clientWidth;
      const h = sparkCanvas.clientHeight;
      if (sparkCanvas.width !== w || sparkCanvas.height !== h) {
        sparkCanvas.width = w;
        sparkCanvas.height = h;
      }
      const limit = Math.min(46, Math.round(w / 26));
      if (time > 0.9 && sparks.length < limit && Math.random() < dt * (9 + fan * 40)) {
        const nearPointer = Math.random() < fan * 0.7;
        const max = 2.2 + Math.random() * 3;
        sparks.push({
          x: nearPointer ? pointer.x * w + (Math.random() - 0.5) * 120 : Math.random() * w,
          y: nearPointer ? (1 - pointer.y) * h : h * (0.68 + Math.random() * 0.34),
          vx: (Math.random() - 0.5) * 24,
          vy: -(40 + Math.random() * 90),
          life: 0,
          max,
          size: 0.7 + Math.random() * 1.5,
        });
      }
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life > s.max) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx += Math.sin(time * 2.1 + s.y * 0.02) * 26 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const t = s.life / s.max;
        const alpha = Math.min(1, t * 8) * (1 - t);
        ctx.strokeStyle = `rgba(255, ${Math.round(190 - 110 * t)}, ${Math.round(90 - 70 * t)}, ${alpha})`;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      time += dt;
      fanTarget *= Math.pow(0.25, dt);
      fan += (fanTarget - fan) * Math.min(1, dt * 5);
      quad.resize(1.5);
      quad.set("uRes", canvas.width, canvas.height);
      quad.set("uTime", time);
      quad.set("uIgnite", 1 - Math.pow(1 - Math.min(1, time / 2.6), 2));
      quad.set("uFan", fan);
      quad.set("uPointer", pointer.x, pointer.y);
      quad.draw();
      drawSparks(dt);
      schedule();
    };
    const schedule = () => {
      if (!frame && loaded && visible && !pausedRef.current && !dead) {
        frame = requestAnimationFrame(tick);
      } else if (!frame) {
        last = 0;
      }
    };
    wakeRef.current = schedule;

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (e.clientY > r.bottom) return;
      pointer.x = (e.clientX - r.left) / r.width;
      pointer.y = 1 - (e.clientY - r.top) / r.height;
      fanTarget = Math.min(1, fanTarget + 0.12);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    const onLost = (e: Event) => {
      e.preventDefault();
      dead = true;
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    loadImage(src)
      .then((image) => {
        if (dead) return;
        quad.bind(0, "uImage", quad.texture(image));
        quad.set("uImageAspect", image.naturalWidth / image.naturalHeight);
        loaded = true;
        setReady(true);
        schedule();
      })
      .catch(() => {});

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("webglcontextlost", onLost);
      quad.destroy();
    };
  }, [src]);

  return (
    <div aria-hidden="true" className={`absolute inset-0 ${ready ? "" : "invisible"}`}>
      <canvas ref={fireRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={sparkRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
