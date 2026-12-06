import { motion, useReducedMotion } from 'framer-motion';
import { AUTHORS, INSTITUTION } from '../domain/report';
import { WalkingCrowd } from '../simulation/WalkingCrowd';
import { Section, Squiggle } from '../ui/Section';

export function Hero() {
  const reduced = useReducedMotion();
  return (
    <section id="inicio" className="relative flex min-h-[100svh] flex-col justify-center pt-16">
      <div className="mx-auto grid w-full max-w-6xl items-end gap-10 px-5 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0.15 : 0.5, ease: 'easeOut' }}
        >
          <p className="mb-4 text-base text-mut">
            Trabajo práctico · {INSTITUTION.course}
          </p>
          <h1 className="max-w-4xl text-5xl leading-[1.05] font-semibold sm:text-7xl">
            Teoría de colas en la portería <span>Metro Poblado</span>
          </h1>
          <Squiggle />
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-mut">
            Entre las 5:45 y las 6:05 a.m. la fila llega hasta las escaleras del Metro. Aquí se muestra cómo se midió el sistema,
            qué dicen los modelos M/M/1, M/M/2 y M/D/1, y cuánto cuesta cada alternativa.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-[auto_1fr] sm:gap-12">
            <ul className="space-y-1 font-semibold">
              {AUTHORS.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <p className="text-sm leading-relaxed text-mut">
              {INSTITUTION.name}
              <br />
              {INSTITUTION.program} · {INSTITUTION.city}, {INSTITUTION.year}
            </p>
          </div>
        </motion.div>
        <figure>
          <img
            src={`${import.meta.env.BASE_URL}foto2.jpg`}
            alt="Fila de estudiantes esperando frente a la portería, con las escaleras de la estación Poblado al fondo."
            className="aspect-[4/3] w-full border border-line object-cover"
          />
          <figcaption className="mt-2 text-sm text-mut">La fila crece desde la puerta hacia las escaleras de la estación.</figcaption>
        </figure>
      </div>
      <div className="mx-auto mt-10 w-full max-w-6xl px-5">
        <WalkingCrowd />
      </div>
      <a href="#contexto" className="mx-auto mt-6 mb-8 text-sm text-mut hover:text-acc">
        Desliza para empezar ↓
      </a>
    </section>
  );
}

export function Problem() {
  return (
    <Section
      id="contexto"
      kicker="El problema"
      title="A las 5:45 a.m. el Metro descarga pasajeros y hay un solo celador"
      lead={
        <>
          Entre las 5:45 y las 6:05 a.m., antes de las clases de 6:00, el Metro descarga oleadas de pasajeros y un único celador
          valida el ingreso con lector óptico.
        </>
      }
    >
      <div className="grid items-end gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="num text-[7rem] leading-none font-bold text-acc sm:text-[10rem]">720</p>
          <p className="mt-2 text-xl font-semibold">Personas observadas en 60 minutos</p>
          <p className="text-mut">20 minutos por mañana (5:45–6:05) durante 3 jornadas.</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-l-2 border-acc pl-6">
          <div>
            <dt className="text-sm text-mut">Celadores</dt>
            <dd className="num text-4xl font-bold">1</dd>
          </div>
          <div>
            <dt className="text-sm text-mut">Llegadas promedio</dt>
            <dd className="num text-4xl font-bold">
              12<span className="mt-1 block text-base font-medium text-mut"> /min</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-mut">Pico 6:00–6:05</dt>
            <dd className="num text-4xl font-bold text-busy">
              16.9<span className="mt-1 block text-base font-medium text-mut"> /min</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-mut">Capacidad del celador</dt>
            <dd className="num text-4xl font-bold">
              15<span className="mt-1 block text-base font-medium text-mut"> /min</span>
            </dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}

export function Place() {
  return (
    <Section
      id="lugar"
      kicker="1 · Información general del sistema"
      title="Portería de acceso peatonal, sede El Poblado"
      lead={
        <>
          Politécnico Colombiano Jaime Isaza Cadavid. El acceso queda contiguo y con conexión directa a las escaleras de la
          estación Poblado del Metro de Medellín.
        </>
      }
    >
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <dl className="space-y-6">
          <div>
            <dt className="font-bold">Servicio que presta</dt>
            <dd className="mt-1 text-mut">
              Validación de identidad y control de ingreso para estudiantes, docentes, personal administrativo y visitantes.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Mecanismo principal</dt>
            <dd className="mt-1 text-mut">
              Escaneo del código de barras del carné institucional (físico o digital) con un lector óptico.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Contingencia</dt>
            <dd className="mt-1 text-mut">Verificación manual con cédula de ciudadanía u horario académico.</dd>
          </div>
          <div>
            <dt className="font-bold">Cómo se forma la fila</dt>
            <dd className="mt-1 text-mut">Fila única, en estricto orden de llegada, que se prolonga hacia las escaleras del Metro.</dd>
          </div>
        </dl>
        <div className="grid gap-4 sm:grid-cols-2">
          <figure>
            <img src={`${import.meta.env.BASE_URL}foto1.jpg`} alt="El celador escanea el carné de un estudiante con el lector óptico en la puerta de la portería." className="aspect-[4/3] w-full border border-line object-cover" loading="lazy" />
            <figcaption className="mt-2 text-sm text-mut">El celador valida el carné con el lector óptico.</figcaption>
          </figure>
          <figure className="sm:mt-12">
            <img src={`${import.meta.env.BASE_URL}foto2.jpg`} alt="Fila de estudiantes esperando frente a la portería, con las escaleras de la estación Poblado al fondo." className="aspect-[4/3] w-full border border-line object-cover" loading="lazy" />
            <figcaption className="mt-2 text-sm text-mut">La fila crece desde la puerta hacia las escaleras de la estación.</figcaption>
          </figure>
        </div>
      </div>
    </Section>
  );
}

export function Objective() {
  return (
    <Section id="objetivo" kicker="2 · Objetivo general" title="Medir, modelar y proponer">
      <blockquote className="max-w-4xl border-l-4 border-acc pl-6 text-2xl leading-relaxed text-balance">
        Analizar el flujo de usuarios en la portería peatonal Metro Poblado con modelos de Teoría de Colas, para determinar
        las medidas de desempeño actuales en los minutos previos a las clases de 6:00 a.m. y proponer alternativas que
        reduzcan los tiempos de espera.
      </blockquote>
      <ol className="mt-12 grid gap-8 sm:grid-cols-3">
        {[
          ['Medir', 'Contar llegadas cada 5 minutos y cronometrar el servicio durante 3 jornadas.'],
          ['Modelar', 'Clasificar el sistema con la notación de Kendall-Lee y calcular sus medidas de desempeño.'],
          ['Proponer', 'Comparar un segundo celador (M/M/2) y un torniquete automático (M/D/1) por desempeño y costo.'],
        ].map(([t, d], i) => (
          <li key={t}>
            <span className="num text-5xl font-bold text-acc/40">0{i + 1}</span>
            <h3 className="mt-1 text-xl font-bold">{t}</h3>
            <p className="mt-1 text-mut">{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function QueueDiagram() {
  return (
    <svg viewBox="0 0 640 150" className="w-full text-acc" role="img" aria-label="Diagrama: las llegadas Poisson forman una fila única FIFO, pasan por un servidor y salen.">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 75 h70" markerEnd="url(#arr)" />
        <path d="M110 50 h250 M110 100 h250" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={335 - i * 40} cy={75} r={11} />
        ))}
        <path d="M380 75 h40" markerEnd="url(#arr)" />
        <circle cx={480} cy={75} r={42} />
        <path d="M530 75 h80" markerEnd="url(#arr)" />
      </g>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </marker>
      </defs>
      <g fill="var(--mut)" fontSize="13" fontFamily="system-ui" textAnchor="middle">
        <text x="55" y="60">λ = 12 pers/min</text>
        <text x="235" y="130">Fila única · FIFO · capacidad ilimitada</text>
        <text x="480" y="80" fill="currentColor" fontWeight="700">K = 1</text>
        <text x="480" y="138">µ = 15 pers/min</text>
        <text x="575" y="60">salida</text>
      </g>
    </svg>
  );
}

export function Kendall() {
  const letters = [
    ['M', 'Llegadas', 'Poisson con parámetro λ: las personas llegan de forma aleatoria e independiente.'],
    ['M', 'Servicio', 'Exponencial con parámetro µ: el tiempo varía según si el usuario trae el carné listo, lo busca o requiere validación manual.'],
    ['1', 'Servidores', 'Un único celador con lector óptico (K = 1).'],
  ];
  return (
    <Section
      id="modelo"
      kicker="3 · Características del sistema"
      title="Notación de Kendall-Lee: M/M/1"
      lead="Un sistema de una sola fase y un solo canal. Cada letra describe una parte del proceso."
    >
      <div className="grid gap-8 sm:grid-cols-3">
        {letters.map(([l, t, d], i) => (
          <div key={i} className="border-t-2 border-acc pt-4">
            <span className="num text-7xl leading-none font-bold text-acc">{l}</span>
            <h3 className="mt-3 text-lg font-bold">{t}</h3>
            <p className="mt-1 text-mut">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-14">
        <QueueDiagram />
      </div>
      <dl className="mt-12 grid gap-x-12 gap-y-6 md:grid-cols-3">
        <div>
          <dt className="font-bold">Población infinita</dt>
          <dd className="mt-1 text-sm text-mut">
            La comunidad académica que entra por la estación supera de lejos las 30 unidades: la llegada de una persona no
            cambia la tasa global.
          </dd>
        </div>
        <div>
          <dt className="font-bold">Capacidad ilimitada</dt>
          <dd className="mt-1 text-sm text-mut">
            La fila no tiene un tope de rechazo; simplemente se prolonga hacia las escaleras del Metro.
          </dd>
        </div>
        <div>
          <dt className="font-bold">Disciplina FIFO</dt>
          <dd className="mt-1 text-sm text-mut">El primero en llegar es el primero en ser atendido, en una fila única.</dd>
        </div>
      </dl>
    </Section>
  );
}
