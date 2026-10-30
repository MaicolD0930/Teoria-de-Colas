import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { QueueSim } from '../domain/engine';
import { fmt, money } from '../domain/format';
import { totalCost, type Theory } from '../domain/theory';
import { clockLabel, useTicker } from './hooks';

interface Props {
  sim: QueueSim;
  theory: Theory;
  active: boolean;
  cs: number;
  ck: number;
}

export function MetricsPanel({ sim, theory: T, active, cs, ck }: Props) {
  useTicker(400, active);
  const s = sim.stats();
  const K = sim.cfg.K;
  const rows: [string, number | null, number | undefined, number][] = [
    ['Utilización por servidor ρ', s.rho, T.rho, 3],
    ['Lq · personas en cola', s.lq, T.lq, 2],
    ['Ls · personas en el sistema', s.ls, T.ls, 2],
    ['Wq · espera en cola (s)', s.wq, T.wq, 1],
    ['Ws · tiempo en el sistema (s)', s.ws, T.ws, 1],
  ];
  const ctSim = s.t > 0 ? totalCost(s.ls, K, cs, ck) : null;
  const ctTh = T.ls != null ? totalCost(T.ls, K, cs, ck) : undefined;
  const hist = sim.history.map((h) => ({ t: h.t, q: h.q }));

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="min-w-0 overflow-x-auto">
        <table className="num w-full text-sm">
          <caption className="sr-only">Medidas simuladas frente a teóricas</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-mut">
              <th className="py-2 pr-2 font-semibold">Medida</th>
              <th className="py-2 px-2 text-right font-semibold">Simulado</th>
              <th className="py-2 pl-2 text-right font-semibold">Teórico{T.approx ? ' (aprox.)' : ''}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, sv, tv, d]) => (
              <tr key={name} className="border-b border-line/60">
                <td className="py-1.5 pr-2">{name}</td>
                <td className="py-1.5 px-2 text-right font-semibold text-acc">{fmt(sv, d)}</td>
                <td className="py-1.5 pl-2 text-right">{fmt(tv, d)}</td>
              </tr>
            ))}
            <tr>
              <td className="py-1.5 pr-2">Costo total CT ($/hora)</td>
              <td className="py-1.5 px-2 text-right font-semibold text-acc">{ctSim == null ? '—' : money(ctSim)}</td>
              <td className="py-1.5 pl-2 text-right">{ctTh == null ? '—' : money(ctTh)}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-xs text-mut">
          {s.arrivals} llegadas · {s.served} atendidos · cola máxima {s.maxQueue} · {fmt(s.t / 60, 1)} min simulados
        </p>
        {!T.stable && (
          <p className="mt-2 text-sm font-semibold text-busy">
            ρ ≥ 1: llegan más personas de las que se pueden atender; la fila crece sin límite y no hay valores teóricos.
          </p>
        )}
      </div>
      <div className="min-w-0">
        <p className="mb-1 text-xs font-semibold text-mut">Personas en cola durante los últimos 20 min simulados</p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hist} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="t"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(t) => clockLabel(t).slice(0, 4)}
                tick={{ fill: 'var(--mut)', fontSize: 11 }}
                stroke="var(--line)"
                minTickGap={30}
              />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--mut)', fontSize: 11 }} stroke="var(--line)" />
              <Tooltip
                contentStyle={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--ink)' }}
                labelFormatter={(t) => clockLabel(Number(t))}
                formatter={(v) => [v, 'en cola']}
              />
              {T.lq != null && (
                <ReferenceLine y={T.lq} stroke="var(--t2)" strokeDasharray="5 4" label={{ value: `Lq teórico ${fmt(T.lq, 2)}`, fill: 'var(--t2)', fontSize: 11, position: 'insideTopRight' }} />
              )}
              <Area type="stepAfter" dataKey="q" stroke="var(--acc)" fill="var(--acc)" fillOpacity={0.12} strokeWidth={1.8} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
