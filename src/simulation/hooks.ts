import { useEffect, useRef, useState, type RefObject } from 'react';
import type { QueueSim } from '../domain/engine';

export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = '120px'): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/**
 * Avanza un reloj simulado compartido y lleva todas las simulaciones al mismo instante,
 * así varios escenarios con la misma semilla corren sincronizados.
 */
export function useSimDriver(sims: QueueSim[], speed: number, playing: boolean, active: boolean) {
  const clock = useRef(0);
  const simsRef = useRef(sims);
  const opts = useRef({ speed, playing, active });
  opts.current = { speed, playing, active };

  useEffect(() => {
    simsRef.current = sims;
    clock.current = 0;
  }, [sims]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const o = opts.current;
      if (o.playing) {
        clock.current += dt * o.speed;
        for (const s of simsRef.current) s.advanceTo(clock.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return clock;
}

/** Vuelve a renderizar cada `ms` mientras `active` (para paneles que leen estado mutable). */
export function useTicker(ms: number, active: boolean) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setN((n) => n + 1), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}

export function clockLabel(t: number): string {
  const tm = ((t % 1200) + 1200) % 1200;
  const total = 5 * 60 + 45 + Math.floor(tm / 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const s = Math.floor(tm % 60);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} a.m.`;
}
