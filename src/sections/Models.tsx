import { DEFAULT_CONFIG, type SimConfig } from '../domain/engine';
import type { Costs } from '../domain/report';
import { Simulator } from '../simulation/Simulator';
import { CapacityChart, PnChart, RatesChart } from '../ui/charts';
import { Measure } from '../ui/Measure';
import { Section } from '../ui/Section';

const MM1: SimConfig = { ...DEFAULT_CONFIG };
const MM2: SimConfig = { ...DEFAULT_CONFIG, K: 2 };
const MD1: SimConfig = { ...DEFAULT_CONFIG, dist: 'det' };

const T = String.raw;

function SubHead({ children }: { children: string }) {
  return <h3 className="mt-16 mb-2 text-2xl font-bold">{children}</h3>;
}

export function CurrentModel({ costs }: { costs: Costs }) {
  return (
    <Section
      id="actual"
      kicker="4 · Modelo actual · Simulación 1"
      title="M/M/1: un celador, llegadas Poisson y servicio exponencial"
      lead={
        <>
          Cada punto que baja por las escaleras es una persona. Hace la fila, espera su turno y el cuadro se pone rojo mientras
          el celador la atiende. Con <b>λ = 12</b> y <b>µ = 15</b> personas/min, compara lo simulado con las fórmulas.
        </>
      }
      reveal={false}
      wide
    >
      <Simulator config={MM1} name="actual M/M/1" cs={costs.cs} ck={costs.ckGuard} scene="guard" />

      <SubHead>Las medidas de desempeño, paso a paso</SubHead>
      <p className="max-w-3xl text-mut">
        Fórmulas para un solo servidor (K = 1) con llegadas Poisson y servicio exponencial. Todo se calcula por minuto y se
        convierte a segundos al final.
      </p>
      <div className="mt-6">
        <Measure title="Factor de utilización" formula={T`\rho = \frac{\lambda}{\mu} = P_w`} steps={T`\rho = \frac{12}{15} = 0.80 < 1`} result="ρ = 0.80">
          El celador está ocupado el 80 % del tiempo. Como ρ &lt; 1, el sistema es estable: en promedio alcanza a atender a
          todos, pero queda en una zona de alta vulnerabilidad.
        </Measure>
        <Measure title="Unidades promedio en el sistema" formula={T`L_s = \frac{\lambda}{\mu - \lambda}`} steps={T`L_s = \frac{12}{15 - 12} = \frac{12}{3}`} result="Ls = 4 personas">
          En promedio hay 4 personas en la portería: una siendo atendida y el resto esperando.
        </Measure>
        <Measure title="Unidades promedio en la cola" formula={T`L_q = \frac{\lambda^2}{\mu(\mu - \lambda)}`} steps={T`L_q = \frac{12^2}{15\,(15 - 12)} = \frac{144}{45}`} result="Lq = 3.2 personas">
          Sin contar a quien está siendo atendido, la fila tiene 3.2 personas en promedio.
        </Measure>
        <Measure title="Tiempo promedio en el sistema" formula={T`W_s = \frac{1}{\mu - \lambda}`} steps={T`W_s = \frac{1}{15 - 12} = 0.333\ \text{min} \times 60`} result="Ws = 20 s">
          Desde que llega hasta que cruza la puerta: 4 segundos de servicio y 16 segundos en la fila.
        </Measure>
        <Measure title="Tiempo promedio de espera en la cola" formula={T`W_q = \frac{\lambda}{\mu(\mu - \lambda)}`} steps={T`W_q = \frac{12}{15\,(15 - 12)} = 0.2667\ \text{min} \times 60`} result="Wq = 16 s">
          Lo que una persona pasa quieta en la fila antes de llegar al celador.
        </Measure>
        <Measure title="Probabilidad de que el sistema esté vacío" formula={T`P_0 = 1 - P_w = 1 - \rho`} steps={T`P_0 = 1 - 0.80`} result="P₀ = 0.20 (20 %)">
          Solo una de cada cinco veces se llega a la portería y se entra sin hacer fila.
        </Measure>
        <Measure title="Probabilidad de exactamente 4 personas" formula={T`P_n = \left(1 - \frac{\lambda}{\mu}\right)\left(\frac{\lambda}{\mu}\right)^n,\quad n = 4`} steps={T`P_4 = \left(1 - \frac{12}{15}\right)\left(\frac{12}{15}\right)^4 = 0.2 \times 0.4096`} result="P₄ = 0.0819 (8.19 %)">
          Hay un 8.19 % de probabilidad de llegar y encontrar exactamente 4 personas: 3 en la fila y 1 siendo atendida.
        </Measure>
        <Measure title="Probabilidad de más de 4 personas" formula={T`P(L > n) = \left(\frac{\lambda}{\mu}\right)^{n+1}`} steps={T`P(L > 4) = \left(\frac{12}{15}\right)^{5} = 0.8^5`} result="P(L > 4) = 0.3276 (32.76 %)">
          Una de cada tres veces hay más de 4 personas. Esto explica por qué la fila colapsa hacia las escaleras del Metro con
          tanta frecuencia.
        </Measure>
      </div>

      <div className="mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-[1fr_1.4fr] md:gap-12">
        <div>
          <h4 className="font-bold">Toda la distribución Pn</h4>
          <p className="mt-1 text-sm text-mut">
            Probabilidad de encontrar n personas en el sistema con ρ = 0.8. En naranja, n = 4; en rojo, todos los casos con más
            de 4, que suman 32.76 %. La cola de la distribución es larga: hay probabilidad real de encontrar 10 o más.
          </p>
        </div>
        <PnChart />
      </div>

      <div className="mt-16 border-y-4 border-signal bg-station px-6 py-12 sm:px-10">
        <p className="max-w-3xl text-2xl leading-snug font-semibold text-balance text-[#f4f7f5] sm:text-4xl">
          Si en promedio se esperan 16 segundos, ¿por qué la fila llega a las escaleras?
        </p>
        <a href="#analisis" className="mt-6 inline-block bg-signal px-5 py-2.5 font-semibold text-station">
          Ver la respuesta ↓
        </a>
      </div>
    </Section>
  );
}

export function Analysis() {
  return (
    <Section
      id="analisis"
      kicker="5 · Análisis de resultados"
      title="El promedio esconde los picos"
      lead="El sistema es estable en el papel (ρ < 1), pero con 80 % de utilización queda muy expuesto. Tres factores explican la congestión observada en campo."
      wide
    >
      <div className="grid gap-16">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <p className="num text-5xl font-bold text-acc/40">01</p>
            <h3 className="text-xl font-bold">El «efecto Metro»: llegadas en lotes</h3>
            <p className="mt-2 text-mut">
              El M/M/1 supone que λ = 12 es constante, pero la Tabla 1 muestra oleadas. Entre las 6:00 y las 6:05 llegaron hasta
              86 personas (Día 2), es decir, <b className="text-ink">λ ≈ 17.2 personas/min</b>. Como 17.2 &gt; 15, en esos minutos
              llegan más personas de las que el celador puede atender: ρ supera 1 y la fila crece sin control hasta desbordarse
              hacia las escaleras.
            </p>
          </div>
          <RatesChart />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <p className="num text-5xl font-bold text-acc/40">02</p>
            <h3 className="text-xl font-bold">Alta varianza del servicio</h3>
            <p className="mt-2 text-mut">
              El 70 % de los usuarios presenta demoras. Mientras el celador atiende una validación manual (6 a 8 s), su capacidad
              momentánea cae a <b className="text-ink">µ ≈ 8.5 personas/min</b>, por debajo de las 12 que llegan. Si eso coincide
              con una descarga del Metro, la fila se multiplica.
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-mut">Capacidad instantánea (pers/min) = 60 / tiempo de servicio</p>
            <CapacityChart />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div>
            <p className="num text-5xl font-bold text-acc/40">03</p>
            <h3 className="text-xl font-bold">Un solo canal (K = 1)</h3>
            <p className="mt-2 text-mut">
              Con un único celador el sistema no tiene respaldo. Cualquier contratiempo humano detiene el 100 % del ingreso y
              genera un efecto dominó que retrasa el inicio de la jornada.
            </p>
          </div>
          <p className="self-center border-l-4 border-acc pl-5 text-lg">
            Por eso las propuestas atacan dos frentes: <b>más servidores</b> para absorber los picos, o <b>cero variabilidad</b>{' '}
            en el servicio mediante automatización.
          </p>
        </div>
      </div>
    </Section>
  );
}

export function Proposal1({ costs }: { costs: Costs }) {
  return (
    <Section
      id="propuesta-1"
      kicker="6 · Propuesta 1 · Simulación 2"
      title="M/M/2: un segundo celador en la hora pico"
      lead="Asignar un segundo guarda con lector de código de barras de 5:45 a 6:05 a.m., compartiendo la misma fila. Parámetros: λ = 12, µ = 15 y K = 2."
      reveal={false}
      wide
    >
      <Simulator config={MM2} name="propuesta 1, M/M/2" cs={costs.cs} ck={costs.ckGuard} scene="twin" />

      <SubHead>Medidas de desempeño con dos servidores</SubHead>
      <p className="max-w-3xl text-mut">
        Con K servidores ya no basta con ρ: hay que calcular primero la probabilidad de sistema vacío P₀, y a partir de ella la
        cola. En el informe se usa ρ = λ/µ = 0.80 como la carga total que se reparte entre los dos celadores.
      </p>
      <div className="mt-6">
        <Measure title="Carga del sistema" formula={T`\rho = \frac{\lambda}{\mu}`} steps={T`\rho = \frac{12}{15}`} result="ρ = 0.80">
          Es la misma demanda del sistema actual, ahora repartida entre dos celadores.
        </Measure>
        <Measure
          title="Probabilidad de que el sistema esté vacío"
          formula={T`P_0 = \left[\sum_{n=0}^{K-1} \frac{\rho^n}{n!} + \frac{K\mu\,\rho^K}{K!\,(K\mu - \lambda)}\right]^{-1}`}
          steps={T`P_0 = \left[\left(\frac{0.8^0}{0!} + \frac{0.8^1}{1!}\right) + \frac{2(15)(0.8)^2}{2!\,(2(15) - 12)}\right]^{-1} = \left[1.8 + 0.5333\right]^{-1}`}
          result="P₀ = 0.4286"
        >
          El 42.86 % del tiempo no hay nadie en la portería (coincide con la tabla de valores de P₀).
        </Measure>
        <Measure
          title="Unidades promedio en la cola"
          formula={T`L_q = P_0 \left[\frac{\lambda\,\mu\,\rho^K}{(K-1)!\,(K\mu - \lambda)^2}\right]`}
          steps={T`L_q = 0.4286 \left[\frac{12\,(15)\,(0.8)^2}{(2-1)!\,(2(15) - 12)^2}\right] = 0.4286 \times \frac{115.2}{324}`}
          result="Lq = 0.1523 personas"
        >
          La fila prácticamente desaparece: de 3.2 personas a 0.15 (coincide con la tabla de valores de Lq).
        </Measure>
        <Measure title="Unidades promedio en el sistema" formula={T`L_s = L_q + \frac{\lambda}{\mu}`} steps={T`L_s = 0.1523 + 0.80`} result="Ls = 0.9523 personas">
          Menos de una persona en promedio en toda la portería.
        </Measure>
        <Measure title="Tiempo promedio de espera en la cola" formula={T`W_q = \frac{L_q}{\lambda}`} steps={T`W_q = \frac{0.1523}{12} = 0.0126\ \text{min} \times 60`} result="Wq = 0.76 s">
          Menos de un segundo de espera.
        </Measure>
        <Measure title="Tiempo promedio en el sistema" formula={T`W_s = W_q + \frac{1}{\mu}`} steps={T`W_s = 0.0126 + \frac{1}{15} = 0.0792\ \text{min} \times 60`} result="Ws = 4.76 s">
          4 segundos de servicio y 0.76 segundos de fila.
        </Measure>
        <Measure title="Utilización por servidor" formula={T`U = \frac{\lambda}{K\,\mu}`} steps={T`U = \frac{12}{2 \times 15}`} result="U = 0.40 (40 %)">
          Cada celador queda ocupado el 40 % del tiempo: hay holgura de sobra para absorber las oleadas del Metro.
        </Measure>
      </div>
      <p className="mt-6 max-w-3xl border-l-4 border-signal bg-soft px-5 py-4 text-lg">
        Esta opción absorbe los picos del Metro de inmediato: la cola se reduce un <b>95.2 %</b> (de 3.2 a 0.15 personas) y la
        espera casi desaparece.
      </p>
    </Section>
  );
}

export function Proposal2({ costs }: { costs: Costs }) {
  return (
    <Section
      id="propuesta-2"
      kicker="6 · Propuesta 2 · Simulación 3"
      title="M/D/1: un torniquete automático de 4 segundos fijos"
      lead="Reemplazar la revisión humana por un torniquete con lector óptico o biométrico fijo, que atiende a todos exactamente en 4 segundos. Parámetros: λ = 12 y µ = 15."
      reveal={false}
      wide
    >
      <Simulator config={MD1} name="propuesta 2, M/D/1" cs={costs.cs} ck={costs.ckTurnstile} scene="auto" />

      <SubHead>Medidas de desempeño con servicio constante</SubHead>
      <p className="max-w-3xl text-mut">
        La «D» significa servicio determinístico: no hay variabilidad. Las llegadas siguen siendo Poisson, así que la fila no
        desaparece, pero se acorta.
      </p>
      <div className="mt-6">
        <Measure title="Factor de utilización" formula={T`\rho = \frac{\lambda}{\mu}`} steps={T`\rho = \frac{12}{15}`} result="ρ = 0.80">
          El torniquete trabaja el mismo 80 % del tiempo que el celador: la mejora no viene de ser más rápido en promedio.
        </Measure>
        <Measure title="Unidades promedio en la cola" formula={T`L_q = \frac{\lambda^2}{2\mu(\mu - \lambda)}`} steps={T`L_q = \frac{12^2}{2(15)\,(15 - 12)} = \frac{144}{90}`} result="Lq = 1.6 personas">
          Es la misma fórmula del M/M/1 con un 2 en el denominador: al quitar la varianza del servicio, la cola se reduce
          exactamente a la mitad.
        </Measure>
        <Measure title="Unidades promedio en el sistema" formula={T`L_s = L_q + \frac{\lambda}{\mu}`} steps={T`L_s = 1.6 + 0.80`} result="Ls = 2.4 personas">
          Frente a 4 personas del sistema actual.
        </Measure>
        <Measure title="Tiempo promedio de espera en la cola" formula={T`W_q = \frac{L_q}{\lambda}`} steps={T`W_q = \frac{1.6}{12} = 0.1333\ \text{min} \times 60`} result="Wq = 8 s">
          La mitad de los 16 s actuales.
        </Measure>
        <Measure title="Tiempo promedio en el sistema" formula={T`W_s = \frac{L_s}{\lambda}`} steps={T`W_s = \frac{2.4}{12} = 0.2\ \text{min} \times 60`} result="Ws = 12 s">
          8 segundos de fila y 4 de servicio.
        </Measure>
      </div>
      <p className="mt-6 max-w-3xl border-l-4 border-signal bg-soft px-5 py-4 text-lg">
        Al suprimir la varianza humana, la cola y los tiempos de espera se reducen a la <b>mitad exacta</b> del modelo M/M/1, con
        un solo punto de atención.
      </p>
    </Section>
  );
}
