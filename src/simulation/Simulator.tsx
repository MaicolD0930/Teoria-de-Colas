import { useMemo, useRef, useState } from 'react';
import { QueueSim, type ArrivalPattern, type SimConfig } from '../domain/engine';
import { theory } from '../domain/theory';
import { useInView, useSimDriver } from './hooks';
import { AutoCanvas } from './AutoCanvas';
import { GuardCanvas } from './GuardCanvas';
import { MetricsPanel } from './MetricsPanel';
import { TwinCanvas } from './TwinCanvas';
import { Button, GuardLegend, Segmented, SPEEDS } from '../ui/controls';

interface Props {
  config: SimConfig;
  name: string;
  cs: number;
  ck: number;
  /** Un celador, dos porterías o el torniquete. */
  scene: 'guard' | 'twin' | 'auto';
}

/** Simulador de un escenario del informe, con controles básicos. */
export function Simulator({ config, name, cs, ck, scene }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  const [pattern, setPattern] = useState<ArrivalPattern>(config.pattern);
  const [speed, setSpeed] = useState(2.5);
  const [playing, setPlaying] = useState(true);
  const [runId, setRunId] = useState(0);

  const sim = useMemo(() => new QueueSim({ ...config, pattern }), [config, pattern, runId]);
  const sims = useMemo(() => [sim], [sim]);
  useSimDriver(sims, speed, playing, inView);
  const T = useMemo(() => theory(config.lambda, config.beta, config.K, config.dist), [config]);

  return (
    <div ref={box} className="border-y border-line bg-paper px-3 py-5 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented
          label="Patrón de llegadas"
          value={pattern}
          onChange={setPattern}
          options={[
            { value: 'const', label: 'λ constante' },
            { value: 'peak', label: 'Oleadas reales' },
          ]}
        />
        <Segmented label="Velocidad" value={speed} onChange={setSpeed} options={SPEEDS} />
        <Button onClick={() => setPlaying((p) => !p)} pressed={!playing}>
          {playing ? 'Pausa' : 'Continuar'}
        </Button>
        <Button onClick={() => setRunId((n) => n + 1)}>Reiniciar</Button>
      </div>
      {scene === 'guard' ? (
        <GuardCanvas
          sim={sim}
          active={inView}
          speed={speed}
          playing={playing}
          ariaLabel={`Simulación animada del escenario ${name}: personas bajando la escalera hacia la portería, haciendo fila y pasando cuando el celador las llama.`}
        />
      ) : scene === 'twin' ? (
        <TwinCanvas
          sim={sim}
          active={inView}
          speed={speed}
          playing={playing}
          ariaLabel={`Simulación animada del escenario ${name}: personas bajando la escalera hacia las dos porterías, en una sola fila, y pasando por el celador que queda libre.`}
        />
      ) : (
        <AutoCanvas
          sim={sim}
          active={inView}
          speed={speed}
          playing={playing}
          ariaLabel={`Simulación animada del escenario ${name}: personas bajando la escalera hacia el torniquete, haciendo fila y pasando cuando el lector abre la talanquera.`}
        />
      )}
      <div className="mt-2 mb-5">
        <GuardLegend busyLabel={scene === 'auto' ? 'letrero en rojo: torniquete ocupado' : undefined} />
        {pattern === 'peak' && (
          <p className="mt-2 text-xs text-mut">
            Oleadas reales: λ cambia cada 5 min según la Tabla 1 (10.1 → 8.3 → 12.7 → 16.9 pers/min). La columna «Teórico»
            sigue usando el λ promedio de 12, por eso la simulación se aleja en el último bloque.
          </p>
        )}
      </div>
      <MetricsPanel sim={sim} theory={T} active={inView} cs={cs} ck={ck} />
    </div>
  );
}
