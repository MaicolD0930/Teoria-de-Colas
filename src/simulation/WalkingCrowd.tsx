import { useEffect, useRef } from 'react';
import type { UserType } from '../domain/report';
import { drawFacade } from './facade';
import { createWalker, drawFigure, type GatePerson } from './guardScene';
import { usePrefersReducedMotion } from './hooks';

const WALKERS: { offset: number; type: UserType; speed: number }[] = [
  { offset: 0, type: 1, speed: 46 },
  { offset: 0.22, type: 0, speed: 52 },
  { offset: 0.47, type: 1, speed: 44 },
  { offset: 0.7, type: 2, speed: 40 },
];

/** Misma altura de escena que las simulaciones: fachada hasta el piso y franja de andén. */
const SCENE_FLOOR = 340;
const SCENE_H = 400;
const SCALE = 0.64;
const H = Math.round(SCENE_H * SCALE);
const GROUND = SCENE_FLOOR * SCALE;

function drawStationFloor(g: CanvasRenderingContext2D, width: number) {
  g.fillStyle = '#394050';
  g.fillRect(0, GROUND, width, H - GROUND);
  g.fillStyle = '#4a5266';
  g.fillRect(0, GROUND, width, 5 * SCALE);
  g.strokeStyle = 'rgba(255,255,255,.07)';
  g.lineWidth = 2;
  const step = 60 * SCALE;
  for (let x = 0; x < width + step; x += step) {
    g.beginPath();
    g.moveTo(x, GROUND + 5 * SCALE);
    g.lineTo(x - 30 * SCALE, H);
    g.stroke();
  }
}

function drawPorteria(g: CanvasRenderingContext2D) {
  g.save();
  g.scale(SCALE, SCALE);
  drawFacade(g);
  g.restore();

  const wall = 175 * SCALE;
  const doorTop = 208 * SCALE;
  const signH = 16;
  const signW = 96;
  const signX = wall - 36;
  const signY = doorTop - signH - 6;
  g.fillStyle = '#f2c14e';
  g.fillRect(signX, signY, signW, signH);
  g.fillStyle = '#2a2f3b';
  g.font = 'bold 11px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PORTERIA', signX + signW / 2, signY + signH / 2 + 0.5);
  g.textBaseline = 'alphabetic';

  const post = signX + signW - 8;
  g.fillStyle = '#3a4254';
  g.fillRect(post, signY, 10, GROUND - signY);
  g.fillStyle = '#4f5870';
  g.fillRect(post, signY, 3, GROUND - signY);
}

/** Las mismas figuras, el andén y la fachada de las simulaciones. */
export function WalkingCrowd() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext('2d')!;
    const figs: GatePerson[] = WALKERS.map((wk, i) => createWalker(i + 1, wk.type, 0));
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, H);
      drawStationFloor(g, w);
      const t = (now - start) / 1000;
      const span = w + 80;
      const door = 172 * SCALE;
      WALKERS.forEach((wk, i) => {
        const fig = figs[i];
        const x = reduced ? w * (0.28 + wk.offset * 0.6) : w + 40 - ((t * wk.speed + wk.offset * span) % span);
        const alpha = Math.min(1, Math.max(0, (x - door) / (60 * SCALE)));
        if (alpha <= 0) return;
        fig.x = x;
        fig.ph = reduced ? 0 : t * wk.speed * (Math.PI / 50);
        fig.st = 0;
        fig.raise = fig.kind === 1 && x < 340 * SCALE && x > 220 * SCALE ? 1 : 0;
        fig.a = alpha;
        drawFigure(g, fig, GROUND, t, SCALE);
      });
      drawPorteria(g);
      if (!reduced) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return <canvas ref={ref} className="block h-64 w-full" aria-hidden="true" />;
}
