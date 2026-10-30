import type { ReactNode } from 'react';
import { Tex } from './Tex';

interface Props {
  title: string;
  formula: string;
  steps: string;
  result: string;
  children?: ReactNode;
}

/** Una medida de desempeño: fórmula general, sustitución con los datos y lectura en palabras. */
export function Measure({ title, formula, steps, result, children }: Props) {
  return (
    <div className="grid gap-3 border-t border-line py-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] md:gap-8">
      <div>
        <h4 className="font-bold">{title}</h4>
        {children && <div className="mt-1 text-sm leading-relaxed text-mut">{children}</div>}
      </div>
      <div className="min-w-0">
        <Tex block>{formula}</Tex>
        <Tex block>{steps}</Tex>
        <p className="num mt-1 text-2xl font-bold text-acc">{result}</p>
      </div>
    </div>
  );
}
