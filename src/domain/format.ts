export const fmt = (x: number | null | undefined, d = 2) =>
  x == null || !Number.isFinite(x) ? '—' : x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });

export const money = (x: number) => '$' + Math.round(x).toLocaleString('es-CO');

export const pct = (x: number, d = 2) => fmt(x * 100, d) + ' %';
