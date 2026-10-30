import { useId, type ReactNode } from 'react';

export function Button({
  children,
  onClick,
  pressed,
  variant = 'ghost',
  disabled,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  pressed?: boolean;
  variant?: 'ghost' | 'solid';
  disabled?: boolean;
  title?: string;
}) {
  const solid = variant === 'solid' || pressed;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      disabled={disabled}
      title={title}
      className={`border px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
        solid ? 'border-signal bg-signal text-station' : 'border-line bg-paper text-ink hover:border-ink'
      }`}
    >
      {children}
    </button>
  );
}

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex overflow-hidden border border-line bg-paper">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`px-3 py-1.5 text-sm font-semibold transition-colors ${on ? 'bg-signal text-station' : 'text-ink hover:bg-soft'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const SPEEDS = [1, 2.5, 5].map((v) => ({ value: v, label: `${v}×` }));

function StepButton({ up, label, onClick }: { up: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={up ? `Aumentar ${label}` : `Disminuir ${label}`}
      onClick={onClick}
      className={`flex flex-1 items-center justify-center text-station hover:bg-signal/80 ${up ? '' : 'border-t border-station/30'}`}
    >
      <svg viewBox="0 0 12 8" className="h-2 w-2.5" aria-hidden="true">
        <path d={up ? 'M1 6.5 L6 1.5 L11 6.5' : 'M1 1.5 L6 6.5 L11 1.5'} fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}

export function NumberField({ label, value, onChange, step = 500 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  const id = useId();
  const set = (next: number) => onChange(Math.max(0, next));
  return (
    <div className="text-sm">
      <label htmlFor={id} className="text-mut">
        {label}
      </label>
      <div className="mt-1 flex h-11 border border-line bg-bg">
        <input
          id={id}
          type="number"
          min={0}
          step={step}
          value={value}
          onChange={(e) => set(+e.target.value || 0)}
          className="num min-w-0 flex-1 bg-transparent px-3 text-ink outline-none"
        />
        <div className="flex w-8 flex-col bg-signal">
          <StepButton up label={label} onClick={() => set(value + step)} />
          <StepButton up={false} label={label} onClick={() => set(value - step)} />
        </div>
      </div>
    </div>
  );
}

export function GuardLegend({ busyLabel = 'letrero en rojo: celador ocupado' }: { busyLabel?: string }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-mut">
      <li>
        <span className="font-bold" style={{ color: '#2e86ab' }}>●</span> Carné listo (con tarjeta)
      </li>
      <li>
        <span className="font-bold" style={{ color: '#e4572e' }}>●</span> Busca en el bolso (con mochila)
      </li>
      <li>
        <span className="font-bold" style={{ color: '#6a4c93' }}>●</span> Validación manual (mirando el celular)
      </li>
      <li>
        <span className="font-bold text-busy">■</span> {busyLabel}
      </li>
    </ul>
  );
}
