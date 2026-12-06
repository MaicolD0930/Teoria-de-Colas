import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fmt } from '../domain/format';
import { ARRIVALS, LAMBDA, MU, USER_TYPES } from '../domain/report';
import { pn } from '../domain/theory';

const axis = { tick: { fill: 'var(--mut)', fontSize: 12 }, stroke: 'var(--line)' };
const tooltip = {
  contentStyle: { background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--ink)' },
  cursor: { fill: 'var(--soft)' },
};
const legend = { wrapperStyle: { fontSize: 12, color: 'var(--mut)' } };

/** Tabla 1: llegadas por intervalo y día, con el promedio. */
export function ArrivalsChart() {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={ARRIVALS} margin={{ top: 10, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="interval" {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tooltip} formatter={(v, n) => [`${v} personas`, n]} labelFormatter={(l) => `${l} a.m.`} />
          <Legend {...legend} />
          <Bar dataKey="d1" name="Día 1" fill="var(--acc)" fillOpacity={0.35} radius={[3, 3, 0, 0]} />
          <Bar dataKey="d2" name="Día 2" fill="var(--acc)" fillOpacity={0.6} radius={[3, 3, 0, 0]} />
          <Bar dataKey="d3" name="Día 3" fill="var(--acc)" fillOpacity={0.9} radius={[3, 3, 0, 0]} />
          <Line dataKey="avg" name="Promedio" stroke="var(--t2)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--t2)' }} type="monotone" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Tabla 3: composición de usuarios por día (barras apiladas horizontales). */
export function TypesChart() {
  const data = [0, 1, 2].map((d) => ({
    day: `Día ${d + 1}`,
    listo: USER_TYPES[0].counts[d],
    bolso: USER_TYPES[1].counts[d],
    manual: USER_TYPES[2].counts[d],
  }));
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: -6 }}>
          <XAxis type="number" {...axis} />
          <YAxis type="category" dataKey="day" {...axis} width={56} />
          <Tooltip {...tooltip} />
          <Legend {...legend} />
          {USER_TYPES.map((u) => (
            <Bar key={u.key} dataKey={u.key} name={u.label} stackId="a" fill={u.color} fillOpacity={0.8} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Tasa de llegadas por bloque de 5 min y día, frente a la capacidad µ = 15. */
export function RatesChart() {
  const data = ARRIVALS.map((r) => ({ interval: r.interval, d1: r.d1 / 5, d2: r.d2 / 5, d3: r.d3 / 5, avg: r.avg / 5 }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="interval" {...axis} />
          <YAxis {...axis} domain={[0, 20]} />
          <Tooltip {...tooltip} formatter={(v, n) => [`${fmt(Number(v), 1)} pers/min`, n]} />
          <Legend {...legend} />
          {(['d1', 'd2', 'd3'] as const).map((k, i) => (
            <Bar key={k} dataKey={k} name={`Día ${i + 1}`} fill="var(--acc)" fillOpacity={0.4 + i * 0.25} radius={[3, 3, 0, 0]}>
              {data.map((r) => (
                <Cell key={r.interval} fill={r[k] > MU ? 'var(--busy)' : 'var(--acc)'} fillOpacity={0.4 + i * 0.25} />
              ))}
            </Bar>
          ))}
          <ReferenceLine y={MU} stroke="var(--busy)" strokeWidth={2} strokeDasharray="6 4" label={{ value: 'µ = 15 capacidad', fill: 'var(--busy)', fontSize: 12, position: 'insideTopLeft' }} />
          <ReferenceLine y={LAMBDA} stroke="var(--t2)" strokeDasharray="3 4" label={{ value: 'λ promedio = 12', fill: 'var(--t2)', fontSize: 12, position: 'insideBottomLeft' }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Capacidad instantánea del celador según el tipo de usuario que atiende. */
export function CapacityChart() {
  const data = USER_TYPES.map((u) => ({ label: u.label, cap: 60 / u.time, color: u.color, time: u.time }));
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 40, bottom: 0, left: 4 }}>
          <XAxis type="number" {...axis} domain={[0, 32]} />
          <YAxis type="category" dataKey="label" {...axis} width={120} />
          <Tooltip {...tooltip} formatter={(v) => [`${fmt(Number(v), 1)} pers/min`, 'capacidad']} />
          <Bar dataKey="cap" radius={[0, 3, 3, 0]}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.color} fillOpacity={0.8} />
            ))}
            <LabelList dataKey="cap" position="right" formatter={(v) => fmt(Number(v), 1)} fill="var(--ink)" fontSize={12} />
          </Bar>
          <ReferenceLine x={LAMBDA} stroke="var(--busy)" strokeDasharray="6 4" label={{ value: 'λ = 12', fill: 'var(--busy)', fontSize: 12, position: 'top' }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Distribución Pn del M/M/1 con ρ = 0.8, resaltando n = 4 y n > 4. */
export function PnChart({ rho = 0.8 }: { rho?: number }) {
  const data = Array.from({ length: 16 }, (_, n) => ({ n, p: pn(rho, n) * 100 }));
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, bottom: 14, left: -14 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="n" {...axis} label={{ value: 'personas en el sistema (n)', fill: 'var(--mut)', fontSize: 11, position: 'insideBottom', offset: -8 }} />
          <YAxis {...axis} unit="%" />
          <Tooltip {...tooltip} formatter={(v) => [`${fmt(Number(v), 2)} %`, 'Pn']} labelFormatter={(n) => `n = ${n}`} />
          <Bar dataKey="p" radius={[3, 3, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.n} fill={d.n === 4 ? 'var(--t2)' : d.n > 4 ? 'var(--busy)' : 'var(--acc)'} fillOpacity={d.n === 4 ? 0.95 : 0.6} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface CostRow {
  name: string;
  wait: number;
  service: number;
}

/** Costo total apilado: costo de espera (Cs·Ls) + costo del servicio (CK·K). */
export function CostChart({ rows }: { rows: CostRow[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 20, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="name" {...axis} />
          <YAxis {...axis} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
          <Tooltip {...tooltip} formatter={(v, n) => [`$${Math.round(Number(v)).toLocaleString('es-CO')}`, n]} />
          <Legend {...legend} />
          <Bar dataKey="service" name="Servicio CK·K" stackId="c" fill="var(--acc)" fillOpacity={0.75} />
          <Bar dataKey="wait" name="Espera Cs·Ls" stackId="c" fill="var(--t2)" fillOpacity={0.75} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
