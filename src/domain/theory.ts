import type { ServiceDist } from './engine';

export interface Theory {
  /** Utilización por servidor λ/(Kµ). */
  rho: number;
  stable: boolean;
  /** Tiempo medio de servicio usado, s. */
  meanService: number;
  p0?: number;
  lq?: number;
  ls?: number;
  wq?: number;
  ws?: number;
  /** true si es una aproximación (Allen–Cunneen para M/G/K con K > 1). */
  approx: boolean;
  model: string;
}

const factorial = (n: number) => {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
};

/** Coeficiente de variación al cuadrado: 1 en exponencial y 0 en servicio fijo. */
function serviceScv(dist: ServiceDist): number {
  return dist === 'exp' ? 1 : 0;
}

/** P0 y Lq de M/M/K (fórmulas de Erlang). a = λ/µ, rho = a/K. */
function mmk(a: number, K: number) {
  const rho = a / K;
  let sum = 0;
  for (let n = 0; n < K; n++) sum += a ** n / factorial(n);
  const p0 = 1 / (sum + a ** K / (factorial(K) * (1 - rho)));
  const lq = (p0 * a ** K * rho) / (factorial(K) * (1 - rho) ** 2);
  return { p0, lq };
}

/** Medidas teóricas en segundos. λ en pers/min, β en s. */
export function theory(lambdaPerMin: number, beta: number, K: number, dist: ServiceDist): Theory {
  const l = lambdaPerMin / 60;
  const m = beta;
  const a = l * m;
  const rho = a / K;
  const letter = dist === 'exp' ? 'M' : 'D';
  const model = `M/${letter}/${K}`;
  if (rho >= 1) return { rho, stable: false, meanService: m, approx: false, model };

  const scv = serviceScv(dist);
  const { p0, lq: lqExp } = mmk(a, K);
  let lq: number;
  let approx = false;
  if (K === 1) lq = (rho * rho * (1 + scv)) / (2 * (1 - rho)); // Pollaczek–Khinchine
  else if (dist === 'exp') lq = lqExp;
  else {
    lq = (lqExp * (1 + scv)) / 2;
    approx = true;
  }
  const wq = lq / l;
  return {
    rho,
    stable: true,
    meanService: m,
    p0: dist === 'exp' ? p0 : K === 1 ? 1 - rho : undefined,
    lq,
    ls: lq + a,
    wq,
    ws: wq + m,
    approx,
    model,
  };
}

/** Probabilidades del M/M/1. */
export const pn = (rho: number, n: number) => (1 - rho) * rho ** n;
export const pGreater = (rho: number, n: number) => rho ** (n + 1);

export const totalCost = (ls: number, K: number, cs: number, ck: number) => cs * ls + ck * K;
