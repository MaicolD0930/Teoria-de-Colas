import { describe, expect, it } from 'vitest';
import { DAY, QueueSim, type SimConfig } from './engine';
import { pGreater, pn, theory, totalCost } from './theory';

const base: SimConfig = { lambda: 12, beta: 4, K: 1, dist: 'exp', pattern: 'const', seed: 7 };

describe('teoría (valores del informe)', () => {
  it('M/M/1', () => {
    const t = theory(12, 4, 1, 'exp');
    expect(t.rho).toBeCloseTo(0.8, 6);
    expect(t.ls).toBeCloseTo(4, 6);
    expect(t.lq).toBeCloseTo(3.2, 6);
    expect(t.ws).toBeCloseTo(20, 6);
    expect(t.wq).toBeCloseTo(16, 6);
    expect(t.p0).toBeCloseTo(0.2, 6);
    expect(pn(0.8, 4)).toBeCloseTo(0.0819, 4);
    expect(pGreater(0.8, 4)).toBeCloseTo(0.3277, 4);
  });

  it('M/M/2', () => {
    const t = theory(12, 4, 2, 'exp');
    expect(t.p0).toBeCloseTo(0.4286, 4);
    expect(t.lq).toBeCloseTo(0.1524, 4);
    expect(t.ls).toBeCloseTo(0.9524, 4);
    expect(t.wq).toBeCloseTo(0.76, 2);
    expect(t.ws).toBeCloseTo(4.76, 2);
  });

  it('M/D/1', () => {
    const t = theory(12, 4, 1, 'det');
    expect(t.lq).toBeCloseTo(1.6, 6);
    expect(t.ls).toBeCloseTo(2.4, 6);
    expect(t.wq).toBeCloseTo(8, 6);
    expect(t.ws).toBeCloseTo(12, 6);
  });

  it('costos totales', () => {
    expect(totalCost(4, 1, 5500, 20000)).toBe(42000);
    expect(Math.round(totalCost(0.9523, 2, 5500, 20000))).toBe(45238);
    expect(totalCost(2.4, 1, 5500, 20000)).toBe(33200);
  });

  it('inestable si ρ ≥ 1', () => {
    expect(theory(17, 4, 1, 'exp').stable).toBe(false);
  });
});

describe('simulación', () => {
  it('es reproducible con la misma semilla', () => {
    const a = new QueueSim(base);
    const b = new QueueSim(base);
    a.advanceTo(DAY);
    b.advanceTo(DAY);
    expect(a.stats()).toEqual(b.stats());
  });

  it('comparte las mismas llegadas entre escenarios', () => {
    const a = new QueueSim(base);
    const b = new QueueSim({ ...base, K: 2 });
    const c = new QueueSim({ ...base, dist: 'det' });
    [a, b, c].forEach((s) => s.advanceTo(DAY));
    expect(b.stats().arrivals).toBe(a.stats().arrivals);
    expect(c.stats().arrivals).toBe(a.stats().arrivals);
  });

  it('M/M/1 converge a la teoría en régimen estacionario', () => {
    const s = new QueueSim({ ...base, seed: 11 });
    s.advanceTo(400 * 3600);
    const st = s.stats();
    expect(st.rho).toBeCloseTo(0.8, 1);
    expect(st.lq).toBeGreaterThan(2.8);
    expect(st.lq).toBeLessThan(3.6);
    expect(st.wq!).toBeGreaterThan(14);
    expect(st.wq!).toBeLessThan(18);
  });

  it('M/D/1 tiene la mitad de cola que M/M/1', () => {
    const s = new QueueSim({ ...base, dist: 'det', seed: 3 });
    s.advanceTo(400 * 3600);
    expect(s.stats().lq).toBeGreaterThan(1.4);
    expect(s.stats().lq).toBeLessThan(1.8);
  });

  it('las oleadas reales promedian λ = 12 pers/min', () => {
    const s = new QueueSim({ ...base, pattern: 'peak', seed: 5 });
    s.advanceTo(DAY * 300);
    const perMin = s.stats().arrivals / (s.t / 60);
    expect(perMin).toBeGreaterThan(11.6);
    expect(perMin).toBeLessThan(12.4);
  });
});
