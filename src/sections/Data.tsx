import { ARRIVALS, ARRIVALS_TOTAL, BETA_BY_DAY, USER_TYPES } from '../domain/report';
import { ArrivalsChart, TypesChart } from '../ui/charts';
import { HoverTex, type FormulaTip } from '../ui/HoverTex';
import { Section } from '../ui/Section';
import { Tex } from '../ui/Tex';

const [LISTO, BOLSO, MANUAL] = USER_TYPES;
const OBSERVED = ARRIVALS_TOTAL.total;

const BETA_TIPS: Record<string, FormulaTip> = {
  beta: {
    title: 'β · Tiempo promedio ponderado de servicio',
    body: 'Cuánto tarda en promedio el celador con cada persona, teniendo en cuenta qué tan frecuente es cada tipo de usuario.',
  },
  sum: { title: 'Σ · Suma', body: 'Se suman los aportes de los 3 tipos de usuario: carné listo, busca en el bolso y validación manual.' },
  ti: { title: 'tᵢ · Tiempo promedio del tipo i', body: 'Segundos que tarda el celador con cada tipo de usuario (Tabla 2).' },
  wi: {
    title: 'wᵢ · Frecuencia relativa del tipo i',
    body: `Proporción de personas de cada tipo sobre las ${OBSERVED} observadas (Tabla 3). Las tres suman 1.`,
  },
  t0: {
    title: `${LISTO.time} s · Promedio de segundos con el carné listo`,
    body: 'Tiempo promedio de servicio de quienes llegan con el carné físico o digital en la mano. En la Tabla 2 osciló entre 1.0 y 3.0 s.',
    color: LISTO.color,
  },
  w0: {
    title: `${LISTO.share.toFixed(2)} · Porcentaje de personas con el carné listo`,
    body: `El ${Math.round(LISTO.share * 100)} % llegó preparado: ${LISTO.total} de ${OBSERVED} personas (Tabla 3).`,
    color: LISTO.color,
  },
  t1: {
    title: `${BOLSO.time} s · Promedio de segundos buscando en el bolso`,
    body: 'Tiempo promedio de quienes buscan el carné al llegar a la puerta. En la Tabla 2 osciló entre 4.0 y 5.5 s.',
    color: BOLSO.color,
  },
  w1: {
    title: `${BOLSO.share.toFixed(2)} · Porcentaje de personas que buscan en el bolso`,
    body: `El ${Math.round(BOLSO.share * 100)} % no traía el carné listo: ${BOLSO.total} de ${OBSERVED} personas (Tabla 3).`,
    color: BOLSO.color,
  },
  t2: {
    title: `${MANUAL.time} s · Promedio de segundos con validación manual`,
    body: 'Tiempo promedio cuando hay que validar con cédula u horario. En la Tabla 2 osciló entre 6.0 y 8.0 s.',
    color: MANUAL.color,
  },
  w2: {
    title: `${MANUAL.share.toFixed(2)} · Porcentaje de personas con validación manual`,
    body: `El ${Math.round(MANUAL.share * 100)} % necesitó validación con cédula u horario: ${MANUAL.total} de ${OBSERVED} personas (Tabla 3).`,
    color: MANUAL.color,
  },
  p0: {
    title: '0.60 s · Aporte del carné listo',
    body: `${LISTO.time} s × ${LISTO.share.toFixed(2)}. Es lo que este grupo suma al tiempo promedio.`,
    color: LISTO.color,
  },
  p1: {
    title: '2.70 s · Aporte de quienes buscan en el bolso',
    body: `${BOLSO.time} s × ${BOLSO.share.toFixed(2)}. Es el 68 % de los 3.98 s: el grupo que más pesa en la demora.`,
    color: BOLSO.color,
  },
  p2: {
    title: '0.68 s · Aporte de la validación manual',
    body: `${MANUAL.time} s × ${MANUAL.share.toFixed(2)}. Son pocos, pero cada uno tarda más del triple que quien trae el carné listo.`,
    color: MANUAL.color,
  },
  total: { title: '3.98 s · Tiempo promedio ponderado', body: 'La suma de los tres aportes: 0.60 + 2.70 + 0.68.' },
  round: {
    title: '≈ 4 s · Valor usado en el modelo',
    body: 'Se redondea a 4 s. Con eso la tasa de servicio queda en µ = 60 / 4 = 15 personas por minuto.',
  },
};

const th = 'py-2 px-2 text-right text-xs font-semibold text-mut first:pl-0 first:text-left';
const td = 'py-1.5 px-2 text-right first:pl-0 first:text-left';

export function Measurement() {
  return (
    <Section
      id="datos"
      kicker="4 · Metodología de toma de datos"
      title="Tres mañanas, de 5:45 a 6:05 a.m."
      lead="En el intervalo de máxima afluencia antes de las clases de 6:00 se contaron las llegadas cada 5 minutos y se cronometró cuánto tardaba el celador con cada persona."
      wide
    >
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h3 className="font-bold">Tabla 1 · Llegadas por intervalo de 5 minutos</h3>
          <p className="mb-3 text-sm text-mut">La demanda no es pareja: baja hacia las 5:50 y se dispara entre 6:00 y 6:05.</p>
          <ArrivalsChart />
        </div>
        <div className="overflow-x-auto self-end">
          <table className="num w-full text-sm">
            <caption className="sr-only">Tabla 1. Registro de llegadas por intervalos de 5 minutos</caption>
            <thead>
              <tr className="border-b border-line">
                <th className={th}>Intervalo</th>
                <th className={th}>D1</th>
                <th className={th}>D2</th>
                <th className={th}>D3</th>
                <th className={th}>Total</th>
                <th className={th}>Prom.</th>
              </tr>
            </thead>
            <tbody>
              {ARRIVALS.map((r) => (
                <tr key={r.interval} className="border-b border-line/60">
                  <td className={td}>{r.interval}</td>
                  <td className={td}>{r.d1}</td>
                  <td className={td}>{r.d2}</td>
                  <td className={td}>{r.d3}</td>
                  <td className={td}>{r.total}</td>
                  <td className={`${td} font-semibold`}>{r.avg}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className={td}>Total (20 min)</td>
                <td className={td}>{ARRIVALS_TOTAL.d1}</td>
                <td className={td}>{ARRIVALS_TOTAL.d2}</td>
                <td className={td}>{ARRIVALS_TOTAL.d3}</td>
                <td className={`${td} text-acc`}>{ARRIVALS_TOTAL.total}</td>
                <td className={td}>{ARRIVALS_TOTAL.avg}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <div className="overflow-x-auto">
          <h3 className="font-bold">Tabla 2 · Tiempos de servicio del celador</h3>
          <p className="mb-3 text-sm text-mut">Escaneo y validación según la condición del usuario.</p>
          <table className="num w-full text-sm">
            <caption className="sr-only">Tabla 2. Muestreo de tiempos de servicio del celador</caption>
            <thead>
              <tr className="border-b border-line">
                <th className={th}>Condición</th>
                <th className={th}>Día 1</th>
                <th className={th}>Día 2</th>
                <th className={th}>Día 3</th>
                <th className={th}>Prom.</th>
              </tr>
            </thead>
            <tbody>
              {USER_TYPES.map((u) => (
                <tr key={u.key} className="border-b border-line/60">
                  <td className={td}>
                    <span className="font-bold" style={{ color: u.color }}>
                      ●
                    </span>{' '}
                    {u.label}
                  </td>
                  {u.ranges.map((r, i) => (
                    <td key={i} className={`${td} whitespace-nowrap`}>
                      {r}
                    </td>
                  ))}
                  <td className={`${td} font-semibold`}>{u.time.toFixed(1)} s</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className={td}>Promedio ponderado β</td>
                {BETA_BY_DAY.map((b, i) => (
                  <td key={i} className={td}>
                    {b.toFixed(1)} s
                  </td>
                ))}
                <td className={`${td} text-acc`}>4.0 s</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h3 className="font-bold">Tabla 3 · ¿Cómo llega la gente a la puerta?</h3>
          <p className="mb-3 text-sm text-mut">
            De 720 personas, 216 traían el carné listo (30 %), 432 lo buscaron en el bolso (60 %) y 72 necesitaron validación
            manual (10 %).
          </p>
          <TypesChart />
        </div>
      </div>
    </Section>
  );
}

export function Parameters() {
  return (
    <Section
      id="parametros"
      kicker="4 · Parámetros de entrada"
      title="De los datos a λ y µ"
      lead="Los parámetros se calcularon con las condiciones que generan los picos, para que el modelo refleje la congestión real."
    >
      <div className="grid gap-14">
        <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <div>
            <h3 className="text-xl font-bold">Tasa de llegadas λ</h3>
            <p className="mt-2 text-mut">
              Se suman las tres jornadas: 720 personas en 60 minutos consolidados (20 minutos × 3 días).
            </p>
          </div>
          <div>
            <Tex block>{String.raw`\lambda = \frac{720\ \text{personas}}{60\ \text{minutos}} = 12\ \text{personas/min}`}</Tex>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <div>
            <h3 className="text-xl font-bold">Tiempo promedio ponderado β</h3>
            <p className="mt-2 text-mut">
              Cada tipo de usuario pesa según su frecuencia relativa wᵢ (Tabla 3) y su tiempo promedio tᵢ (Tabla 2). El 60 %
              que busca el carné aporta casi todo el tiempo.
            </p>
          </div>
          <div>
            <HoverTex tips={BETA_TIPS}>
              {String.raw`\htmlData{tip=beta}{\beta} = \htmlData{tip=sum}{\sum} \htmlData{tip=ti}{t_i}\, \htmlData{tip=wi}{w_i} = (\htmlData{tip=t0}{2})(\htmlData{tip=w0}{0.30}) + (\htmlData{tip=t1}{4.5})(\htmlData{tip=w1}{0.60}) + (\htmlData{tip=t2}{6.8})(\htmlData{tip=w2}{0.10})`}
            </HoverTex>
            <HoverTex tips={BETA_TIPS}>
              {String.raw`\htmlData{tip=beta}{\beta} = \htmlData{tip=p0}{0.60} + \htmlData{tip=p1}{2.70} + \htmlData{tip=p2}{0.68} = \htmlData{tip=total}{3.98\ \text{s}} \approx \htmlData{tip=round}{4\ \text{s}}`}
            </HoverTex>
            <div className="mt-4 flex h-9 w-full overflow-hidden border border-line" aria-hidden="true">
              {USER_TYPES.map((u) => (
                <div
                  key={u.key}
                  className="flex items-center justify-center text-xs font-bold text-paper"
                  style={{ width: `${((u.share * u.time) / 3.98) * 100}%`, background: u.color }}
                >
                  {(u.share * u.time).toFixed(2)} s
                </div>
              ))}
            </div>
            <p className="mt-1 text-xs text-mut">Aporte de cada tipo de usuario a los 3.98 s.</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:gap-12">
          <div>
            <h3 className="text-xl font-bold">Tasa de servicio µ</h3>
            <p className="mt-2 text-mut">Si cada persona toma 4 s, en un minuto el celador puede atender a 15.</p>
          </div>
          <div>
            <Tex block>{String.raw`\mu = \frac{1}{\beta} = \frac{1\ \text{persona}}{4\ \text{s}} \cdot \frac{60\ \text{s}}{1\ \text{min}} = 15\ \text{personas/min}`}</Tex>
          </div>
        </div>
      </div>
    </Section>
  );
}
