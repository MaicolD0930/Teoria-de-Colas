import { useEffect, useRef } from 'react';
import type { QueueSim } from '../domain/engine';
import { clockLabel, usePrefersReducedMotion } from './hooks';
import { paintAuto, SCENE_H, SCENE_W, stepWalker, syncWalkers, type GatePerson } from './guardScene';

interface Props {
  sim: QueueSim;
  active: boolean;
  ariaLabel: string;
  /** 1, 2.5 o 5. La misma cifra que adelanta el reloj del modelo. */
  speed: number;
  playing: boolean;
}

export function AutoCanvas({ sim, active, ariaLabel, speed, playing }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef(sim);
  simRef.current = sim;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const reduced = usePrefersReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  useEffect(() => {
    if (!active) return;
    const cv = canvasRef.current!;
    const g = cv.getContext('2d')!;
    const vis = new Map<number, GatePerson>();
    let lastSim: QueueSim | null = null;
    let gateOpen = 0;
    let time = 0;
    let raf = 0;
    let last = performance.now();
    let bitmap = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const S = simRef.current;
      const reducedNow = reducedRef.current;
      if (S !== lastSim) {
        vis.clear();
        gateOpen = 0;
        lastSim = S;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (bitmap !== dpr) {
        cv.width = Math.round(SCENE_W * dpr);
        cv.height = Math.round(SCENE_H * dpr);
        bitmap = dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, SCENE_W, SCENE_H);

      const hidden = syncWalkers(vis, S);
      const pace = playingRef.current ? speedRef.current : 0;
      const motion = reducedNow ? 0 : dt * pace;
      time += motion;
      for (const p of vis.values()) stepWalker(p, dt, reducedNow, pace);

      let near = false;
      for (const p of vis.values()) {
        if (p.x > 205 && p.x < 310 && p.a > 0.2) near = true;
      }
      const open = near ? 1 : 0;
      gateOpen = reducedNow ? open : gateOpen + (open - gateOpen) * Math.min(1, motion * 6);

      const busy = S.servers.some((s) => s.busy);
      paintAuto(g, [...vis.values()], gateOpen, time, busy);

      g.font = '600 13px system-ui, sans-serif';
      g.textAlign = 'right';
      g.fillStyle = '#1e2430';
      g.fillText(clockLabel(S.t), SCENE_W - 18, 28);
      g.fillText(`En cola: ${S.queue.length}`, SCENE_W - 18, 46);
      if (hidden > 0) {
        g.fillStyle = '#b42318';
        g.fillText(`+${hidden} en la plataforma`, SCENE_W - 18, 64);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className="block w-full"
      style={{ aspectRatio: `${SCENE_W} / ${SCENE_H}`, height: 'auto' }}
    />
  );
}
