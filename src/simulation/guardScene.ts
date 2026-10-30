import type { QueueSim } from '../domain/engine';
import type { UserType } from '../domain/report';
import { drawFacade } from './facade';
import { drawMetro } from './metro';

/** Escena del HTML del guardia, en coordenadas fijas. El lienzo se escala con CSS. */
export const SCENE_W = 900;
export const SCENE_H = 400;
const GY = 340;

const SERVE_X = 300;
const QUEUE_X0 = 364;
const SPACING = 46;
const SPAWN_X = 948;
const MAX_IN_LINE = 12;
/**
 * A 1× el tramo del andén a la puerta dura unos 4 s, como en la escena anterior.
 * El control de velocidad multiplica este ritmo: 5× mueve personas, fila y seña cinco veces más rápido.
 */
const FLOW_AT_1X = 200 / 98;

const PANTS = ['#2d3142', '#3d405b', '#4a4e69', '#264653'];
const HAIR = ['#2b1d0e', '#1a1a1a', '#6b3e1d', '#c68b3e'];
const SKIN = ['#f1c9a0', '#d9a273', '#a8704a', '#7a4a2c'];
const PACKS = ['#2f3a4f', '#c0392b', '#1f7a5c', '#d68910'];

/** 0 mochila, 1 tarjeta, 2 celular. El tipo del informe se dibuja con la figura que le corresponde. */
export type GateKind = 0 | 1 | 2;

export interface GatePerson {
  id: number;
  kind: GateKind;
  x: number;
  ph: number;
  st: number;
  raise: number;
  a: number;
  base: number;
  shirt: string;
  pants: string;
  hair: string;
  skin: string;
  pack: string;
  target: number;
  /** El modelo ya terminó el servicio; la figura sigue hasta la puerta y después cruza. */
  released: boolean;
  leaving: boolean;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function pick(list: string[], n: number) {
  return list[Math.abs(n) % list.length];
}

/** Carné listo lleva la tarjeta, quien busca en el bolso la mochila, y la validación mira el celular. */
function kindOf(type: UserType): GateKind {
  if (type === 0) return 1;
  if (type === 1) return 0;
  return 2;
}

function shirtOf(kind: GateKind) {
  if (kind === 0) return '#e4572e';
  if (kind === 1) return '#2e86ab';
  return '#6a4c93';
}

export function createWalker(id: number, type: UserType, x = SPAWN_X + (id % 4) * 14): GatePerson {
  const kind = kindOf(type);
  return {
    id,
    kind,
    x,
    ph: ((id % 7) / 7) * 6,
    st: 0,
    raise: 0,
    a: 1,
    base: kind === 2 ? 82 : 98 + (id % 6) * 2.4,
    shirt: shirtOf(kind),
    pants: pick(PANTS, id),
    hair: pick(HAIR, id * 3 + 1),
    skin: pick(SKIN, id * 5 + 2),
    pack: pick(PACKS, id * 7 + 3),
    target: x,
    released: false,
    leaving: false,
  };
}

/** Altura del piso según x. Escalera de 6 peldaños entre x = 560 y x = 800. */
function hOf(x: number) {
  const u = (x - 560) / 40;
  if (u <= 0) return 0;
  if (u >= 6) return 180;
  const i = Math.floor(u);
  const f = u - i;
  const t = clamp((1 - f) / 0.3, 0, 1);
  const s = t * t * (3 - 2 * t);
  return 30 * i + 30 * (1 - s);
}

/**
 * Avanza el paso con la misma regla del HTML y se detiene en el puesto de la fila.
 * `pace` es el control de velocidad: 0 en pausa, 1, 2.5 o 5. A 1× el andén se cruza en unos 4 s.
 */
export function stepWalker(p: GatePerson, dt: number, reduced: boolean, pace = 1) {
  const step = dt * pace * FLOW_AT_1X;
  const onSt = p.x > 560 && p.x < 810 ? 1 : 0;
  if (reduced) {
    if (p.released && p.x - SERVE_X <= 8) p.leaving = true;
    p.x = p.leaving ? 140 : p.target;
    p.st = p.x > 560 && p.x < 810 ? 1 : 0;
    p.ph = 0;
    p.raise = p.x < 340 && p.x > 240 ? 1 : 0;
    p.a = clamp((p.x - 172) / 60, 0, 1);
    return;
  }
  if (p.released && !p.leaving && p.x - SERVE_X <= 8) p.leaving = true;
  p.st += (onSt - p.st) * Math.min(1, step * 8);
  const v = p.base * (1 - 0.22 * p.st);
  let moved = 0;
  if (p.leaving) {
    moved = v * step;
    p.x -= moved;
  } else if (p.x - p.target > 1.5) {
    moved = Math.min(p.x - p.target, v * step);
    p.x -= moved;
  } else {
    p.x += (p.target - p.x) * Math.min(1, step * 8);
    const aim = Math.round(p.ph / Math.PI) * Math.PI;
    p.ph += (aim - p.ph) * Math.min(1, step * 6);
  }
  if (moved) p.ph += (moved * Math.PI) / 50;
  p.raise += (((p.x < 340 && p.x > 240) ? 1 : 0) - p.raise) * Math.min(1, step * 7);
  p.a = clamp((p.x - 172) / 60, 0, 1);
}

/** Sincroniza las figuras con la cola y el celador. Devuelve cuántas personas de la fila no caben en el andén. */
export function syncWalkers(vis: Map<number, GatePerson>, sim: QueueSim) {
  const keep = new Set<number>();
  for (const d of sim.departures) {
    const w = vis.get(d.person.id) ?? createWalker(d.person.id, d.person.type);
    w.released = true;
    if (w.x - SERVE_X <= 8) w.leaving = true;
    else if (!w.leaving) w.target = SERVE_X;
    vis.set(d.person.id, w);
    keep.add(d.person.id);
  }
  sim.departures.length = 0;

  for (const s of sim.servers) {
    if (!s.busy || !s.person) continue;
    const id = s.person.id;
    const w = vis.get(id) ?? createWalker(id, s.person.type);
    if (!w.leaving) w.target = SERVE_X;
    vis.set(id, w);
    keep.add(id);
  }

  const shown = Math.min(sim.queue.length, MAX_IN_LINE);
  for (let i = 0; i < shown; i++) {
    const person = sim.queue[i];
    const w = vis.get(person.id) ?? createWalker(person.id, person.type);
    if (!w.leaving) w.target = QUEUE_X0 + i * SPACING;
    vis.set(person.id, w);
    keep.add(person.id);
  }

  for (const [id, w] of vis) {
    if (w.leaving && w.x <= 150) vis.delete(id);
    else if (!keep.has(id) && !w.leaving && !w.released) vis.delete(id);
  }
  return Math.max(0, sim.queue.length - MAX_IN_LINE);
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function limb(x: number, y: number, a1: number, l1: number, a2: number, l2: number) {
  const kx = x - Math.sin(a1) * l1;
  const ky = y + Math.cos(a1) * l1;
  return [kx, ky, kx - Math.sin(a2) * l2, ky + Math.cos(a2) * l2];
}

function stroke(g: CanvasRenderingContext2D, c: string, w: number, pts: number[]) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k);
  const grn = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `rgb(${r},${grn},${b})`;
}

function drawLeg(g: CanvasRenderingContext2D, p: GatePerson, s: number, hx: number, hy: number, amp: number, far: boolean) {
  const ph = p.ph + s * Math.PI;
  const th = amp * Math.sin(ph);
  const k = 0.1 + (0.9 + 0.45 * p.st) * Math.max(0, Math.cos(ph));
  const [kx, ky, ex, ey] = limb(hx, hy, th, 28, th - k, 28);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  stroke(g, far ? shade(p.pants, 0.7) : p.pants, 9.5, [hx, hy, kx, ky, ex, ey]);
  stroke(g, far ? '#15171d' : '#23262f', 6.5, [ex + 2, ey + 2, ex - 9, ey + 3]);
}

function drawArm(g: CanvasRenderingContext2D, p: GatePerson, s: number, sx: number, sy: number, far: boolean, time: number) {
  const ph = p.ph + s * Math.PI + Math.PI;
  let a1 = 0.55 * Math.sin(ph) * (1 - 0.25 * p.st);
  let a2 = a1 + 0.4 + 0.3 * Math.max(0, Math.sin(ph));
  const near = !far;
  if (near && p.kind === 1) {
    a1 += (0.95 - a1) * p.raise;
    a2 += (1.95 - a2) * p.raise;
  }
  if (near && p.kind === 2) {
    a1 = 0.32;
    a2 = 2.25 + 0.03 * Math.sin(time * 4);
  }
  if (far && p.kind === 2) {
    a1 *= 0.35;
    a2 = a1 + 0.3;
  }
  const [kx, ky, ex, ey] = limb(sx, sy, a1, 21, a2, 19);
  g.lineCap = 'round';
  stroke(g, far ? shade(p.shirt, 0.7) : p.shirt, 7.5, [sx, sy, kx, ky]);
  stroke(g, far ? shade(p.skin, 0.8) : p.skin, 6, [kx, ky, ex, ey]);
  g.fillStyle = far ? shade(p.skin, 0.8) : p.skin;
  g.beginPath();
  g.arc(ex, ey, 3.6, 0, 7);
  g.fill();
  if (near && p.kind === 1) {
    g.save();
    g.translate(ex, ey);
    g.rotate(a2);
    rr(g, -5.5, 0, 11, 14, 2);
    g.fillStyle = '#fff';
    g.fill();
    g.fillStyle = '#2e86ab';
    g.fillRect(-5.5, 3, 11, 3);
    g.fillStyle = '#f2c14e';
    g.fillRect(-3, 8, 5, 4);
    g.restore();
  }
  if (near && p.kind === 2) {
    g.save();
    g.translate(ex, ey);
    g.rotate(a2);
    g.shadowColor = '#8fd0ff';
    g.shadowBlur = 14;
    rr(g, -4.5, -1, 9, 15, 2);
    g.fillStyle = '#10131a';
    g.fill();
    g.shadowBlur = 0;
    rr(g, -3.4, 0.5, 6.8, 12, 1.5);
    g.fillStyle = '#a9dcff';
    g.fill();
    g.restore();
  }
}

function drawPerson(g: CanvasRenderingContext2D, p: GatePerson, time: number, floor?: number) {
  const fy = floor ?? GY - hOf(p.x);
  const amp = 0.55 - 0.12 * p.st;
  const bob = -Math.abs(Math.sin(p.ph)) * 2.6;
  const hx = p.x;
  const hy = fy - 50 + bob;
  g.save();
  g.globalAlpha = p.a;
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.beginPath();
  g.ellipse(p.x + 2, fy + 2, 22, 4, 0, 0, 7);
  g.fill();

  drawLeg(g, p, 1, hx, hy, amp, true);

  const lean = 0.06 + (p.kind === 2 ? 0.1 : 0) + 0.03 * p.st;
  g.save();
  g.translate(hx, hy);
  g.rotate(-lean);
  drawArm(g, p, 1, 0, -43, true, time);

  rr(g, -8.5, -48, 17, 50, 6);
  g.fillStyle = p.shirt;
  g.fill();
  rr(g, -8.5, -8, 17, 12, 4);
  g.fillStyle = p.pants;
  g.fill();

  if (p.kind === 0) {
    rr(g, 5, -46, 19, 38, 6);
    g.fillStyle = p.pack;
    g.fill();
    rr(g, 15, -26, 10, 14, 3);
    g.fillStyle = shade(p.pack, 0.75);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(8, -42, 2, 28);
    stroke(g, shade(p.pack, 0.6), 3.2, [3, -46, -1, -16]);
  }

  const bow = p.kind === 2 ? 1 : 0;
  const cx = -1 - bow * 6;
  const cy = -59 + bow * 2;
  g.save();
  g.translate(cx, cy);
  g.rotate(-bow * 0.25);
  g.fillStyle = p.skin;
  g.beginPath();
  g.arc(0, 0, 11, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(-11, 2, 2.4, 0, 7);
  g.fill();
  g.fillStyle = p.hair;
  g.beginPath();
  g.arc(0, 0, 11.6, -Math.PI * 0.92, Math.PI * 0.42, false);
  g.closePath();
  g.fill();
  g.fillStyle = '#1b1b1b';
  g.beginPath();
  g.arc(-5.5, -1, 1.4, 0, 7);
  g.fill();
  if (bow) {
    const gr = g.createRadialGradient(-12, 6, 1, -12, 6, 22);
    gr.addColorStop(0, 'rgba(160,215,255,.5)');
    gr.addColorStop(1, 'rgba(160,215,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(-12, 6, 22, 0, 7);
    g.fill();
  }
  g.restore();
  g.restore();

  drawLeg(g, p, 0, hx, hy, amp, false);

  g.save();
  g.translate(hx, hy);
  g.rotate(-lean);
  drawArm(g, p, 0, 0, -43, false, time);
  g.restore();
  g.restore();
}

function drawScene(g: CanvasRenderingContext2D, time: number) {
  const sky = g.createLinearGradient(0, 0, 0, GY);
  sky.addColorStop(0, '#cfd8e6');
  sky.addColorStop(1, '#aeb9cc');
  g.fillStyle = sky;
  g.fillRect(0, 0, SCENE_W, GY);
  g.fillStyle = 'rgba(255,255,255,.28)';
  for (let x = 60; x < SCENE_W; x += 120) g.fillRect(x, 30, 70, 110);
  drawMetro(g, time);
  g.fillStyle = '#394050';
  g.fillRect(0, GY, SCENE_W, SCENE_H - GY);
  g.fillStyle = '#4a5266';
  g.fillRect(0, GY, SCENE_W, 5);
  g.strokeStyle = 'rgba(255,255,255,.07)';
  g.lineWidth = 2;
  for (let x = 0; x < SCENE_W; x += 60) {
    g.beginPath();
    g.moveTo(x, GY + 5);
    g.lineTo(x - 30, SCENE_H);
    g.stroke();
  }

  g.fillStyle = '#4b5262';
  g.fillRect(800, 160, 100, 180);
  g.fillStyle = '#8a92ad';
  g.fillRect(800, 160, 100, 5);
  for (let i = 1; i <= 5; i++) {
    const x = 560 + 40 * i;
    const y = GY - 30 * i;
    g.fillStyle = i % 2 ? '#59607a' : '#555c75';
    g.fillRect(x, y, 800 - x, 30 * i);
    g.fillStyle = '#8a92ad';
    g.fillRect(x, y, 40, 5);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(x, y + 5, 3, 30 * i - 5);
  }
}

function drawGuard(g: CanvasRenderingContext2D, gateOpen: number, time: number) {
  const k = gateOpen;
  const hy = GY - 50 + Math.sin(time * 1.6) * 0.8;
  g.save();
  g.translate(218, hy);
  g.scale(-1, 1);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  stroke(g, '#1d2740', 9.5, [-3, 0, -3, 46]);
  stroke(g, '#232e4d', 9.5, [3, 0, 4, 46]);
  stroke(g, '#15171d', 6.5, [-1, 48, -11, 49]);
  stroke(g, '#15171d', 6.5, [6, 48, -4, 49]);
  g.rotate(-0.04 - 0.05 * k);
  let [kx, ky, ex, ey] = limb(0, -43, 0.1, 21, 0.55, 19);
  stroke(g, '#1a2c52', 7.5, [0, -43, kx, ky]);
  stroke(g, '#c08a5e', 6, [kx, ky, ex, ey]);
  rr(g, -8.5, -48, 17, 50, 6);
  g.fillStyle = '#243b6b';
  g.fill();
  rr(g, -8.5, -44, 17, 34, 4);
  g.fillStyle = '#f2c14e';
  g.fill();
  g.fillStyle = '#e8eef7';
  g.fillRect(-8.5, -30, 17, 3);
  g.fillStyle = '#15171d';
  g.fillRect(-8.5, -7, 17, 5);
  g.fillStyle = '#fff';
  g.fillRect(-6, -39, 5, 4);
  const cx = -1;
  const cy = -59;
  g.fillStyle = '#d9a273';
  g.beginPath();
  g.arc(cx, cy, 11, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(cx - 11, cy + 2, 2.4, 0, 7);
  g.fill();
  g.fillStyle = '#1a2c52';
  g.beginPath();
  g.arc(cx, cy, 11.8, Math.PI, 0);
  g.closePath();
  g.fill();
  rr(g, cx - 19, cy - 5, 13, 4, 2);
  g.fill();
  g.fillStyle = '#1b1b1b';
  g.beginPath();
  g.arc(cx - 5.5, cy, 1.4, 0, 7);
  g.fill();
  g.strokeStyle = '#7a4a2c';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(cx - 5, cy + 4, 3.5, 0.2, Math.PI * 0.7);
  g.stroke();
  const a1 = 0.12 + 0.83 * k;
  const a2 = 0.5 + (1.85 + 0.35 * Math.sin(time * 7) - 0.5) * k;
  [kx, ky, ex, ey] = limb(0, -43, a1, 21, a2, 19);
  stroke(g, '#243b6b', 7.5, [0, -43, kx, ky]);
  stroke(g, '#d9a273', 6, [kx, ky, ex, ey]);
  g.fillStyle = '#d9a273';
  g.beginPath();
  g.arc(ex, ey, 3.8, 0, 7);
  g.fill();
  g.restore();
  rr(g, 186, 290, 64, 50, 4);
  g.fillStyle = '#6b4a2f';
  g.fill();
  g.fillStyle = '#8a6240';
  g.fillRect(184, 285, 68, 7);
  g.fillStyle = '#fff';
  g.fillRect(198, 282, 15, 3);
  g.fillStyle = '#2e86ab';
  g.fillRect(228, 278, 8, 7);
}

function drawRail(g: CanvasRenderingContext2D) {
  g.lineCap = 'round';
  stroke(g, '#d9dee9', 4, [560, 250, 800, 70]);
  stroke(g, '#d9dee9', 4, [800, 70, 900, 70]);
  g.lineWidth = 3;
  g.strokeStyle = '#aab2c4';
  for (const x of [560, 640, 720, 800]) {
    const y = 250 - (x - 560) * 0.75;
    const fy = GY - hOf(x + 8);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, Math.min(fy, GY));
    g.stroke();
  }
}

function drawGate(g: CanvasRenderingContext2D, gateOpen: number, busy: boolean) {
  drawFacade(g);
  g.fillStyle = busy ? '#b42318' : '#f2c14e';
  g.fillRect(138, 188, 108, 16);
  g.fillStyle = busy ? '#fff' : '#2a2f3b';
  g.font = 'bold 11px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('PORTERIA', 192, 200);
  g.fillStyle = '#3a4254';
  g.fillRect(246, 188, 14, GY - 188);
  g.fillStyle = '#4f5870';
  g.fillRect(246, 188, 4, GY - 188);
  if (gateOpen > 0.5) {
    g.globalAlpha = clamp((gateOpen - 0.5) * 2, 0, 1);
    rr(g, 86, 150, 84, 24, 9);
    g.fillStyle = '#fff';
    g.fill();
    g.beginPath();
    g.moveTo(153, 173);
    g.lineTo(167, 173);
    g.lineTo(160, 184);
    g.closePath();
    g.fill();
    g.fillStyle = '#1e2430';
    g.font = 'bold 12px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('¡Adelante!', 128, 166);
    g.globalAlpha = 1;
  }
}

export function paintGate(
  g: CanvasRenderingContext2D,
  people: GatePerson[],
  gateOpen: number,
  time: number,
  busy: boolean,
) {
  drawScene(g, time);
  drawGuard(g, gateOpen, time);
  const ordered = [...people].sort((a, b) => b.x - a.x);
  for (const p of ordered) drawPerson(g, p, time);
  drawRail(g);
  drawGate(g, gateOpen, busy);
}

/** Lector y talanquera del HTML automático, sobre la misma fachada de ladrillo. */
function drawTurnstile(g: CanvasRenderingContext2D, gateOpen: number, busy: boolean) {
  drawFacade(g);
  g.fillStyle = busy ? '#b42318' : '#f2c14e';
  g.fillRect(138, 188, 108, 16);
  g.fillStyle = busy ? '#fff' : '#2a2f3b';
  g.font = 'bold 11px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('PORTERIA', 192, 200);
  g.fillStyle = '#3a4254';
  g.fillRect(246, 188, 14, GY - 188);
  g.fillStyle = '#4f5870';
  g.fillRect(246, 188, 4, GY - 188);

  rr(g, 232, 246, 15, 30, 3);
  g.fillStyle = '#1d222c';
  g.fill();
  g.fillStyle = gateOpen > 0.5 ? '#38d996' : '#ff5a5a';
  g.beginPath();
  g.arc(239.5, 254, 3.2, 0, 7);
  g.fill();
  g.fillStyle = '#4a90d9';
  g.fillRect(235, 262, 9, 7);

  const a = gateOpen * 1.45;
  const px = 252;
  const py = 268;
  g.lineCap = 'round';
  stroke(g, '#e9eef7', 6, [px, py, px - Math.cos(a) * 38, py - Math.sin(a) * 38]);
  stroke(g, '#e4572e', 2.5, [px - Math.cos(a) * 10, py - Math.sin(a) * 10, px - Math.cos(a) * 18, py - Math.sin(a) * 18]);
  stroke(g, '#e4572e', 2.5, [px - Math.cos(a) * 26, py - Math.sin(a) * 26, px - Math.cos(a) * 34, py - Math.sin(a) * 34]);
  g.fillStyle = '#2a2f3b';
  g.beginPath();
  g.arc(px, py, 5, 0, 7);
  g.fill();
}

export function paintAuto(
  g: CanvasRenderingContext2D,
  people: GatePerson[],
  gateOpen: number,
  time: number,
  busy: boolean,
) {
  drawScene(g, time);
  const ordered = [...people].sort((a, b) => b.x - a.x);
  for (const p of ordered) drawPerson(g, p, time);
  drawRail(g);
  drawTurnstile(g, gateOpen, busy);
}

/** La misma figura de las simulaciones, con los pies en `ground`. */
export function drawFigure(
  g: CanvasRenderingContext2D,
  person: GatePerson,
  ground: number,
  time: number,
  scale: number,
) {
  g.save();
  g.translate(person.x, ground);
  g.scale(scale, scale);
  drawPerson(g, { ...person, x: 0 }, time, 0);
  g.restore();
}
