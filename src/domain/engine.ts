import { PEAK_RATES, USER_TYPES, LAMBDA, type UserType } from './report';
import { expo, mulberry32 } from './rng';

export type ServiceDist = 'exp' | 'det';
export type ArrivalPattern = 'const' | 'peak';

export interface SimConfig {
  /** Tasa media de llegadas, pers/min. */
  lambda: number;
  /** Tiempo medio de servicio, s. */
  beta: number;
  K: number;
  dist: ServiceDist;
  pattern: ArrivalPattern;
  seed: number;
}

export interface Person {
  id: number;
  arrival: number;
  type: UserType;
  /** Uniforme sorteado al llegar; fija el servicio exponencial de forma reproducible. */
  u: number;
  start: number;
  service: number;
}

export interface Server {
  busy: boolean;
  end: number;
  person: Person | null;
}

export interface Departure {
  person: Person;
  server: number;
}

export interface SimStats {
  t: number;
  rho: number;
  lq: number;
  ls: number;
  wq: number | null;
  ws: number | null;
  served: number;
  arrivals: number;
  queue: number;
  maxQueue: number;
}

/** Duración de una jornada observada: 5:45 a 6:05 a.m. */
export const DAY = 1200;
const BLOCK = 300;
const SAMPLE_EVERY = 2;
const MAX_HISTORY = DAY / SAMPLE_EVERY;

export const DEFAULT_CONFIG: SimConfig = { lambda: LAMBDA, beta: 4, K: 1, dist: 'exp', pattern: 'const', seed: 2026 };

function pickType(u: number): UserType {
  let acc = 0;
  for (let i = 0; i < USER_TYPES.length; i++) {
    acc += USER_TYPES[i].share;
    if (u < acc) return i as UserType;
  }
  return 2;
}

export class QueueSim {
  readonly cfg: SimConfig;
  t = 0;
  queue: Person[] = [];
  servers: Server[];
  /** Salidas pendientes de consumir por el renderizador. */
  departures: Departure[] = [];
  history: { t: number; q: number }[] = [];

  private rand: () => number;
  private nextArrival: number;
  private nextId = 0;
  private nextSample = 0;
  private areaL = 0;
  private areaQ = 0;
  private areaBusy = 0;
  private started = 0;
  private sumWq = 0;
  private sumWs = 0;
  private served = 0;
  private arrivals = 0;
  private maxQueue = 0;

  constructor(cfg: SimConfig) {
    this.cfg = { ...cfg, K: Math.max(1, Math.round(cfg.K)) };
    this.servers = Array.from({ length: this.cfg.K }, () => ({ busy: false, end: 0, person: null }));
    this.rand = mulberry32(cfg.seed);
    this.nextArrival = this.drawArrival(0);
  }

  /** Tasa instantánea de llegadas en pers/s. */
  rate(t: number): number {
    if (this.cfg.pattern === 'peak') {
      const block = Math.floor((t % DAY) / BLOCK);
      return (PEAK_RATES[block] * (this.cfg.lambda / LAMBDA)) / 60;
    }
    return this.cfg.lambda / 60;
  }

  /** Poisson no homogéneo con tasa constante por bloque: al cruzar un bloque se vuelve a sortear (falta de memoria). */
  private drawArrival(from: number): number {
    let t = from;
    for (;;) {
      const r = this.rate(t);
      const cand = t + expo(this.rand(), 1 / r);
      if (this.cfg.pattern === 'const') return cand;
      const blockEnd = t - (t % BLOCK) + BLOCK;
      if (cand <= blockEnd) return cand;
      t = blockEnd;
    }
  }

  private serviceTime(p: Person): number {
    return this.cfg.dist === 'exp' ? expo(p.u, this.cfg.beta) : this.cfg.beta;
  }

  private accumulate(t: number) {
    const d = t - this.t;
    if (d > 0) {
      let busy = 0;
      for (const s of this.servers) if (s.busy) busy++;
      const q = this.queue.length;
      this.areaL += (q + busy) * d;
      this.areaQ += q * d;
      this.areaBusy += busy * d;
      while (this.nextSample <= t) {
        this.history.push({ t: this.nextSample, q });
        if (this.history.length > MAX_HISTORY) this.history.shift();
        this.nextSample += SAMPLE_EVERY;
      }
    }
    this.t = t;
  }

  private startService(s: Server, p: Person, t: number) {
    p.start = t;
    p.service = this.serviceTime(p);
    s.busy = true;
    s.person = p;
    s.end = t + p.service;
    this.started++;
    this.sumWq += t - p.arrival;
  }

  private arrive(t: number) {
    this.arrivals++;
    const p: Person = { id: this.nextId++, arrival: t, type: pickType(this.rand()), u: this.rand(), start: 0, service: 0 };
    const free = this.servers.find((s) => !s.busy);
    if (free) this.startService(free, p, t);
    else {
      this.queue.push(p);
      if (this.queue.length > this.maxQueue) this.maxQueue = this.queue.length;
    }
    this.nextArrival = this.drawArrival(t);
  }

  private depart(i: number, t: number) {
    const s = this.servers[i];
    const p = s.person!;
    this.served++;
    this.sumWs += t - p.arrival;
    this.departures.push({ person: p, server: i });
    if (this.departures.length > 300) this.departures.shift();
    const next = this.queue.shift();
    if (next) this.startService(s, next, t);
    else {
      s.busy = false;
      s.person = null;
    }
  }

  private nextEvent(): { te: number; kind: number } {
    let te = this.nextArrival;
    let kind = -1;
    for (let i = 0; i < this.servers.length; i++) {
      const s = this.servers[i];
      if (s.busy && s.end < te) {
        te = s.end;
        kind = i;
      }
    }
    return { te, kind };
  }

  /** Procesa todos los eventos hasta el instante T (s). */
  advanceTo(T: number) {
    if (T <= this.t) return;
    for (;;) {
      const { te, kind } = this.nextEvent();
      if (te > T) break;
      this.accumulate(te);
      if (kind < 0) this.arrive(te);
      else this.depart(kind, te);
    }
    this.accumulate(T);
  }

  stats(): SimStats {
    const t = this.t || 1;
    return {
      t: this.t,
      rho: this.areaBusy / (t * this.cfg.K),
      lq: this.areaQ / t,
      ls: this.areaL / t,
      wq: this.started ? this.sumWq / this.started : null,
      ws: this.served ? this.sumWs / this.served : null,
      served: this.served,
      arrivals: this.arrivals,
      queue: this.queue.length,
      maxQueue: this.maxQueue,
    };
  }
}
