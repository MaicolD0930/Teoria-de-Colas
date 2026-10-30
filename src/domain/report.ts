export const AUTHORS = [
  'Michael Daniel Colmenares Valderrama',
  'Sara Jiménez Restrepo',
  'Sebastián Montoya Foronda',
];

export const INSTITUTION = {
  name: 'Politécnico Colombiano Jaime Isaza Cadavid',
  course: 'Investigación de Operaciones',
  program: 'Ingeniería Informática',
  city: 'Medellín',
  year: 2026,
};

/** Tabla 1. Llegadas por intervalo de 5 minutos. */
export const ARRIVALS = [
  { interval: '5:45–5:50', d1: 49, d2: 53, d3: 50, total: 152, avg: 50.7 },
  { interval: '5:50–5:55', d1: 37, d2: 44, d3: 43, total: 124, avg: 41.3 },
  { interval: '5:55–6:00', d1: 57, d2: 65, d3: 68, total: 190, avg: 63.3 },
  { interval: '6:00–6:05', d1: 79, d2: 86, d3: 89, total: 254, avg: 84.7 },
];
export const ARRIVALS_TOTAL = { d1: 222, d2: 248, d3: 250, total: 720, avg: 240 };

/** Tasa por bloque de 5 min (pers/min), a partir del promedio de la Tabla 1. */
export const PEAK_RATES = ARRIVALS.map((r) => r.avg / 5);

export type UserType = 0 | 1 | 2;

/** Tablas 2 y 3. Tipos de usuario según su condición de atención. */
export const USER_TYPES = [
  {
    key: 'listo',
    label: 'Carné listo',
    share: 0.3,
    time: 2.0,
    ranges: ['1.0–2.0 s', '2.0–3.0 s', '1.5–2.5 s'],
    counts: [67, 74, 75],
    total: 216,
    color: 'var(--t0)',
  },
  {
    key: 'bolso',
    label: 'Busca en el bolso',
    share: 0.6,
    time: 4.5,
    ranges: ['4.0–5.0 s', '4.0–5.0 s', '4.5–5.5 s'],
    counts: [133, 149, 150],
    total: 432,
    color: 'var(--t1)',
  },
  {
    key: 'manual',
    label: 'Validación manual',
    share: 0.1,
    time: 6.8,
    ranges: ['6.0–7.0 s', '6.0–8.0 s', '6.0–7.5 s'],
    counts: [22, 25, 25],
    total: 72,
    color: 'var(--t2)',
  },
] as const;

export const BETA_BY_DAY = [4.1, 3.9, 4.0];
const BETA = 4; // s
export const LAMBDA = 12; // pers/min
export const MU = 60 / BETA; // 15 pers/min

export interface Costs {
  cs: number;
  ckGuard: number;
  ckTurnstile: number;
}
