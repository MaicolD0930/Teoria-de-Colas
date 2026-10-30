import { fmt, money } from '../domain/format';
import { AUTHORS, INSTITUTION, type Costs } from '../domain/report';
import { theory, totalCost } from '../domain/theory';
import { CostChart } from '../ui/charts';
import { NumberField } from '../ui/controls';
import { Section } from '../ui/Section';
import { Tex } from '../ui/Tex';

export function CostsSection({ costs, setCosts }: { costs: Costs; setCosts: (c: Costs) => void }) {
  const mm1 = theory(12, 4, 1, 'exp');
  const mm2 = theory(12, 4, 2, 'exp');
  const md1 = theory(12, 4, 1, 'det');
  const models = [
    { name: 'Actual · M/M/1', short: 'M/M/1', K: 1, ck: costs.ckGuard, t: mm1, note: 'Más de la mitad del costo es pérdida social: tiempo que la comunidad pasa atascada en la fila.' },
    { name: 'Propuesta 1 · M/M/2', short: 'M/M/2', K: 2, ck: costs.ckGuard, t: mm2, note: 'La nómina se duplica, pero el embotellamiento se elimina casi por completo por poco más que el modelo actual.' },
    { name: 'Propuesta 2 · M/D/1', short: 'M/D/1', K: 1, ck: costs.ckTurnstile, t: md1, note: 'Mantiene un solo canal y reduce a la mitad la pérdida de tiempo: la opción más eficiente a largo plazo.' },
  ].map((m) => ({ ...m, wait: costs.cs * m.t.ls!, service: m.ck * m.K, ct: totalCost(m.t.ls!, m.K, costs.cs, m.ck) }));
  const best = models.reduce((a, b) => (b.ct < a.ct ? b : a));
  const isDefault = costs.cs === 5500 && costs.ckGuard === 20000 && costs.ckTurnstile === 20000;

  const rows: [string, (m: (typeof models)[number]) => string][] = [
    ['Servidores K', (m) => String(m.K)],
    ['Utilización por servidor', (m) => fmt(m.t.rho * 100, 0) + ' %'],
    ['Lq (personas en cola)', (m) => fmt(m.t.lq, m.short === 'M/M/2' ? 4 : 1)],
    ['Ls (personas en el sistema)', (m) => fmt(m.t.ls, m.short === 'M/M/2' ? 4 : 1)],
    ['Wq (espera en cola)', (m) => fmt(m.t.wq, 2) + ' s'],
    ['Ws (tiempo en el sistema)', (m) => fmt(m.t.ws, 2) + ' s'],
  ];

  return (
    <Section
      id="costos"
      kicker="7 · Costo total en cada modelo"
      title="¿Cuál sale más económico?"
      lead="Se busca el equilibrio entre lo que cuesta prestar el servicio y lo que cuesta el tiempo que los usuarios pasan esperando."
      wide
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <Tex block>{String.raw`CT = C_s \cdot L_s + C_K \cdot K`}</Tex>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-bold">Cs = $5.500 por persona por hora</dt>
              <dd className="mt-1 text-mut">
                Costo de oportunidad del tiempo en la fila: 65 % de la hora laboral mínima (≈ $8.333). Se reduce porque la
                mayoría son estudiantes sin salario comercial, sin dejar de reconocer el impacto de los retrasos académicos.
              </dd>
            </div>
            <div>
              <dt className="font-bold">CK = $20.000 por servidor por hora</dt>
              <dd className="mt-1 text-mut">
                Costo mensual de un guarda de empresa privada (≈ $4,8 millones con prestaciones y dotación) entre 240 horas. Para
                el torniquete se asume el mismo valor como amortización y mantenimiento del equipo.
              </dd>
            </div>
          </dl>
          <fieldset className="mt-6 grid grid-cols-1 gap-4 border border-line bg-paper p-4 sm:grid-cols-3">
            <legend className="px-1 text-sm font-semibold">Ajusta los costos ($/hora)</legend>
            <NumberField label="Cs espera" value={costs.cs} onChange={(cs) => setCosts({ ...costs, cs })} />
            <NumberField label="CK celador" value={costs.ckGuard} onChange={(ckGuard) => setCosts({ ...costs, ckGuard })} step={1000} />
            <NumberField label="CK torniquete" value={costs.ckTurnstile} onChange={(ckTurnstile) => setCosts({ ...costs, ckTurnstile })} step={1000} />
          </fieldset>
          {!isDefault && (
            <button type="button" className="mt-3 border border-line bg-paper px-3 py-1.5 text-sm font-semibold text-ink hover:border-ink" onClick={() => setCosts({ cs: 5500, ckGuard: 20000, ckTurnstile: 20000 })}>
              Volver a los valores del informe
            </button>
          )}
          <p className="mt-2 text-xs text-mut">Estos costos también se usan en los simuladores.</p>
        </div>
        <div>
          <CostChart rows={models.map((m) => ({ name: m.short, wait: m.wait, service: m.service }))} />
          <ul className="mt-4 divide-y divide-line">
            {models.map((m) => (
              <li key={m.name} className="grid grid-cols-[1fr_auto] gap-x-4 py-3">
                <span className="font-bold">
                  {m.name} {m === best && <span className="ml-1 rounded bg-t0/15 px-1.5 py-0.5 text-xs text-t0">Menor costo</span>}
                </span>
                <span className="num text-xl font-bold text-acc">{money(m.ct)}</span>
                <span className="num col-span-2 text-sm text-mut">
                  ({fmt(costs.cs, 0)} × {fmt(m.t.ls, 4)}) + ({fmt(m.ck, 0)} × {m.K}). {m.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-16 overflow-x-auto">
        <h3 className="mb-3 text-xl font-bold">Los tres modelos, lado a lado</h3>
        <table className="num w-full min-w-[520px] text-sm">
          <caption className="sr-only">Comparación de medidas de desempeño y costo de los tres modelos</caption>
          <thead>
            <tr className="border-b-2 border-line text-left">
              <th className="py-2 pr-3 font-semibold text-mut">Medida</th>
              {models.map((m) => (
                <th key={m.name} className="px-3 py-2 text-right font-bold">
                  {m.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, f]) => (
              <tr key={label} className="border-b border-line/60">
                <td className="py-2 pr-3">{label}</td>
                {models.map((m) => (
                  <td key={m.name} className="px-3 py-2 text-right">
                    {f(m)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="font-bold">
              <td className="py-2 pr-3">Costo total CT</td>
              {models.map((m) => (
                <td key={m.name} className={`px-3 py-2 text-right ${m === best ? 'text-t0' : 'text-acc'}`}>
                  {money(m.ct)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function Conclusions() {
  const conclusions = [
    ['El sistema actual (M/M/1) no da abasto en los picos', 'Aunque en promedio el celador puede atender el flujo, las oleadas del Metro y las demoras buscando el carné colapsan rápidamente la portería.'],
    ['Dos celadores (M/M/2) eliminan el problema', 'Un segundo guarda en hora pico reduce la cola un 95.2 % (prácticamente a cero) y baja la espera a menos de un segundo.'],
    ['Automatizar (M/D/1) reduce la fila a la mitad', 'Un torniquete estandariza la atención a 4 segundos fijos. Sin la demora humana, la fila cae al 50 % sin contratar más personal.'],
    ['Ahorro económico', 'Al valorar el tiempo que pierden los estudiantes, el torniquete (M/D/1) resultó el modelo más rentable para la institución a largo plazo.'],
  ];
  const recs = [
    ['A corto plazo · medida de choque', 'Asignar un segundo guarda exclusivamente de 5:45 a 6:05 a.m. para frenar de inmediato el embotellamiento hacia el Metro.'],
    ['A largo plazo · infraestructura', 'Instalar torniquetes electrónicos con lectura óptica o NFC: modernizan el acceso, estabilizan los tiempos y reducen el costo total.'],
    ['Credenciales y app institucional', 'Entregar a tiempo el carné físico (se cobra cada semestre) y habilitar una opción sin conexión en la app del Poli, como descargar el código de barras en imagen. Así las caídas de la app no obligan a validar con cédula u horario, que triplica el tiempo de atención.'],
  ];
  return (
    <Section id="conclusiones" kicker="8 · Conclusiones y recomendaciones" title="Qué hacer con la portería" wide>
      <div className="grid gap-14 lg:grid-cols-2">
        <div>
          <h3 className="mb-4 text-xl font-bold">Conclusiones</h3>
          <ol className="space-y-6">
            {conclusions.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="num text-3xl leading-none font-bold text-acc/50">{i + 1}</span>
                <div>
                  <p className="font-bold">{t}</p>
                  <p className="mt-1 text-mut">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="mb-4 text-xl font-bold">Recomendaciones</h3>
          <ul className="space-y-6 border-l-2 border-acc pl-6">
            {recs.map(([t, d]) => (
              <li key={t}>
                <p className="font-bold text-acc">{t}</p>
                <p className="mt-1 text-mut">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="border-t-4 border-signal bg-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.4fr_1fr] sm:items-end">
        <ul className="space-y-1 font-semibold text-ink">
          {AUTHORS.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <div className="text-sm leading-relaxed">
          <p className="text-ink">{INSTITUTION.name}</p>
          <p className="text-mut">{INSTITUTION.course}</p>
          <p className="text-mut">{INSTITUTION.program}</p>
          <p className="mt-4 text-lg font-semibold text-ink">
            {INSTITUTION.city}, {INSTITUTION.year}
          </p>
        </div>
      </div>
    </footer>
  );
}
