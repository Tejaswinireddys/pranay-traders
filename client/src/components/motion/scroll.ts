import { RefObject, useEffect, useState } from "react";

/** True when the visitor has asked their device to reduce motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * Calls `onProgress` with 0..1 as a tall section scrolls past its sticky child.
 * The value eases toward the scroll position, so wheel steps read as one
 * movement, and the loop stops once it has caught up.
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement>,
  onProgress: (p: number) => void,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    let last = 0;
    let eased = -1;
    const step = (now: number) => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const goal = travel <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / travel));
      const dt = last ? Math.min(100, now - last) : 16;
      last = now;
      eased = eased < 0 ? goal : eased + (goal - eased) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - eased) < 0.0004) eased = goal;
      onProgress(eased);
      if (eased !== goal) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [ref, onProgress, enabled]);
}
