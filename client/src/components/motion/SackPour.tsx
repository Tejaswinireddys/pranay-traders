import { useCallback, useEffect, useRef, useState } from "react";
import { SACK_BLUR } from "@/lib/photos";
import { useReducedMotion, useSectionProgress } from "./scroll";

// Frames exported from /media/charcoal-inspection-clip.mp4 at 6 per second.
const FRAME_COUNT = 84;
const frameUrl = (i: number) => `/media/sack/${String(i + 1).padStart(3, "0")}.webp`;

const BEATS = [
  { from: 0, title: "Pick a sack.", text: "This is our own yard footage, shot on a phone and left unedited." },
  { from: 0.3, title: "Tip it out.", text: "Keep scrolling. You are pouring the whole bag, top to bottom." },
  { from: 0.72, title: "Judge what lands.", text: "Whole logs, clean breaks and lump size, all in plain view." },
];

export function SackPour() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const target = useRef(0);
  const [beat, setBeat] = useState(0);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    // Nearest frame that has arrived, so slow connections still see movement.
    for (let step = 0; step < FRAME_COUNT; step++) {
      const image = frames.current[target.current - step] ?? frames.current[target.current + step];
      if (image) {
        ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
        return;
      }
    }
  }, []);

  const onProgress = useCallback(
    (p: number) => {
      target.current = Math.round(p * (FRAME_COUNT - 1));
      setBeat(BEATS.reduce((found, b, i) => (p >= b.from ? i : found), 0));
      draw();
    },
    [draw],
  );
  useSectionProgress(sectionRef, onProgress, !reduced);

  useEffect(() => {
    if (reduced) return;
    let dead = false;
    const stride = window.innerWidth < 768 ? 2 : 1;
    const load = async () => {
      const order: number[] = [];
      // Coarse pass first, then fill the gaps.
      for (const gap of [8, 4, 2, 1].filter((g) => g >= stride)) {
        for (let i = 0; i < FRAME_COUNT; i += gap) if (!order.includes(i)) order.push(i);
      }
      const next = async (): Promise<void> => {
        const i = order.shift();
        if (i === undefined || dead) return;
        const image = new Image();
        image.src = frameUrl(i);
        await image.decode().then(
          () => {
            frames.current[i] = image;
            if (!dead) draw();
          },
          () => {},
        );
        return next();
      };
      await Promise.all(Array.from({ length: 6 }, next));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void load();
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(sectionRef.current!);
    return () => {
      dead = true;
      observer.disconnect();
    };
  }, [reduced, draw]);

  if (reduced) {
    return (
      <section className="bg-[#0d0b0a] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-headline text-6xl font-extrabold uppercase leading-[0.9]">Judge what lands.</h2>
            <p className="mt-4 max-w-prose text-lg text-white/80">
              Our own yard footage of a full sack being emptied, shot on a phone and left unedited.
            </p>
          </div>
          <video
            src="/media/charcoal-inspection-clip.mp4"
            poster={frameUrl(FRAME_COUNT - 1)}
            controls
            playsInline
            preload="none"
            className="mx-auto max-h-[80svh] rounded-xl"
          />
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative h-[340svh] bg-[#0d0b0a] text-white" data-testid="section-sack">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="mx-auto h-full max-w-7xl md:grid md:grid-cols-[1.1fr_1fr] md:items-center md:px-6 lg:px-8">
          <div className="absolute inset-0 md:relative md:inset-auto md:order-2 md:flex md:h-full md:items-center md:justify-end md:pt-16">
            <canvas
              ref={canvasRef}
              width={478}
              height={850}
              role="img"
              aria-label="Two workers empty a sack of hardwood charcoal onto the yard floor"
              className="h-full w-full object-cover md:h-[calc(100svh-8rem)] md:w-auto md:rounded-2xl"
              style={{
                aspectRatio: "478 / 850",
                background: `url("${SACK_BLUR}") center / cover`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent md:hidden" />
          </div>
          <div className="absolute inset-x-0 bottom-0 grid px-4 pb-28 sm:px-6 md:static md:p-0">
            {BEATS.map((b, i) => (
              <div
                key={b.title}
                className={`col-start-1 row-start-1 self-end transition duration-500 ease-out md:self-center ${
                  i === beat ? "opacity-100" : i < beat ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0"
                }`}
              >
                <h2 className="font-headline text-7xl font-extrabold uppercase leading-[0.88] lg:text-9xl">
                  {b.title}
                </h2>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
