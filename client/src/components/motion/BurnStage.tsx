import { useCallback, useEffect, useRef, useState } from "react";
import { createQuad, loadImage, NOISE_GLSL, type Quad } from "./gl";
import { Photo, screenSrc } from "@/components/Photo";
import type { PhotoData } from "@/lib/photos";
import { useReducedMotion, useSectionProgress } from "./scroll";

// Each photo burns away along an ember edge to uncover the next one.
const FRAGMENT = `${NOISE_GLSL}
varying vec2 v;
uniform sampler2D uFrom, uTo;
uniform vec2 uRes; uniform float uMix, uFromAspect, uToAspect;
vec2 cover(float a){
  float k = a / (uRes.x / uRes.y);
  return k > 1.0 ? vec2(0.5 + (v.x - 0.5) / k, v.y) : vec2(v.x, 0.5 + (v.y - 0.5) * k);
}
void main(){
  vec3 from = texture2D(uFrom, cover(uFromAspect)).rgb;
  vec3 to = texture2D(uTo, cover(uToAspect)).rgb;
  vec2 q = v * vec2(uRes.x / uRes.y, 1.0);
  float n = fbm(q * 2.6) * 0.60 + v.y * 0.36 + noise(q * 42.0) * 0.04;
  float d = uMix * 1.35 - 0.16 - n;
  float char_ = smoothstep(-0.16, -0.01, d);
  float line = smoothstep(-0.016, 0.0, d) * (1.0 - smoothstep(0.0, 0.010, d));
  float glow = smoothstep(-0.055, 0.0, d) * (1.0 - smoothstep(0.0, 0.03, d));
  vec3 color = mix(from * (1.0 - char_ * 0.94), to, step(0.0, d));
  color = mix(color, vec3(1.0, 0.30, 0.03), glow * 0.85);
  color = mix(color, vec3(1.0, 0.80, 0.46), line);
  gl_FragColor = vec4(color, 1.0);
}`;

export interface BurnStep {
  title: string;
  desc: string;
  img: PhotoData;
  alt: string;
}

export function BurnStage({ heading, steps }: { heading: string; steps: BurnStep[] }) {
  const reduced = useReducedMotion();
  if (reduced) return <StepList heading={heading} steps={steps} />;
  return <PinnedSteps heading={heading} steps={steps} />;
}

/** Same content without pinning, for visitors who prefer reduced motion. */
function StepList({ heading, steps }: { heading: string; steps: BurnStep[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <h2 className="max-w-2xl font-headline text-5xl font-extrabold uppercase leading-[0.92] sm:text-7xl">
        {heading}
      </h2>
      <ol className="mt-10 grid gap-8 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.title}>
            <Photo photo={s.img} alt={s.alt} loading="lazy" className="aspect-[3/2] w-full rounded-xl object-cover" />
            <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
            <p className="mt-1.5 max-w-prose text-muted-foreground">{s.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PinnedSteps({ heading, steps }: { heading: string; steps: BurnStep[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const render = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  const onProgress = useCallback(
    (p: number) => {
      progress.current = p * (steps.length - 1);
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      setActive(Math.round(progress.current));
      render.current();
    },
    [steps.length],
  );
  useSectionProgress(sectionRef, onProgress);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let quad: Quad | null = null;
    let dead = false;

    const start = async () => {
      quad = createQuad(canvas, FRAGMENT);
      if (!quad) return;
      const images = await Promise.all(steps.map((s) => loadImage(screenSrc(s.img))));
      if (dead) return;
      const q = quad;
      const textures = images.map((i) => q.texture(i));
      render.current = () => {
        const at = Math.min(progress.current, steps.length - 1.0001);
        const i = Math.floor(at);
        // Hold each photo still for part of the scroll so its text can be read.
        const mix = Math.min(1, Math.max(0, (at - i - 0.22) / 0.56));
        q.resize(1.5);
        q.bind(0, "uFrom", textures[i]);
        q.bind(1, "uTo", textures[i + 1]);
        q.set("uFromAspect", images[i].naturalWidth / images[i].naturalHeight);
        q.set("uToAspect", images[i + 1].naturalWidth / images[i + 1].naturalHeight);
        q.set("uRes", canvas.width, canvas.height);
        q.set("uMix", mix);
        q.draw();
      };
      render.current();
      setReady(true);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start().catch(() => {});
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(canvas);
    const onLost = (e: Event) => {
      e.preventDefault();
      render.current = () => {};
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      dead = true;
      render.current = () => {};
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      quad?.destroy();
    };
  }, [steps]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-black text-white"
      style={{ height: `${steps.length * 110}svh` }}
      data-testid="section-burn"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {steps.map((s, i) => (
          <Photo
            key={s.title}
            photo={s.img}
            screen
            alt={s.alt}
            aria-hidden={i !== active}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            style={{ opacity: i === active ? 1 : 0 }}
          />
        ))}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full ${ready ? "" : "invisible"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/50" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pb-24 pt-24 sm:px-6 sm:pb-14 lg:px-8">
          <h2 className="max-w-md font-display text-xl font-bold leading-snug text-white sm:text-2xl">
            {heading}
          </h2>
          <div>
            <ol className="grid max-w-2xl">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  className={`col-start-1 row-start-1 self-end transition duration-500 ease-out ${
                    i === active ? "opacity-100" : i < active ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0"
                  }`}
                >
                  <h3 className="font-headline text-6xl font-extrabold uppercase leading-[0.9] sm:text-8xl">
                    {s.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{s.desc}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 h-0.5 bg-white/25">
              <div ref={barRef} className="h-full origin-left scale-x-0 bg-primary" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
