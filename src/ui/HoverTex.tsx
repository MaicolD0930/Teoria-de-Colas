import katex from 'katex';
import 'katex/dist/katex.min.css';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState, type SyntheticEvent } from 'react';

export interface FormulaTip {
  title: string;
  body: string;
  color?: string;
}

interface Props {
  /** LaTeX donde cada parte explicable va envuelta en \htmlData{tip=clave}{...}. */
  children: string;
  tips: Record<string, FormulaTip>;
}

const TIP_W = 280;

/** Fórmula KaTeX con un cuadro explicativo al pasar el mouse, enfocar con Tab o tocar cada término marcado. */
export function HoverTex({ children, tips }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const tipId = useId();
  /** x, y: punto de anclaje del cuadro relativo al contenedor; arrow: desplazamiento de la flecha hacia el término. */
  const [active, setActive] = useState<{ key: string; x: number; y: number; arrow: number } | null>(null);
  const html = useMemo(
    () =>
      katex.renderToString(children, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: (ctx) => ctx.command === '\\htmlData',
      }),
    [children],
  );

  useEffect(() => {
    wrap.current?.querySelectorAll<HTMLElement>('[data-tip]').forEach((el) => {
      const t = tips[el.dataset.tip!];
      el.tabIndex = 0;
      if (t) el.setAttribute('aria-label', `${t.title}. ${t.body}`);
    });
  }, [html, tips]);

  useEffect(() => {
    wrap.current?.querySelectorAll<HTMLElement>('[data-tip]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.tip === active?.key);
    });
  }, [active]);

  const show = (e: SyntheticEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    const box = wrap.current;
    if (!el || !box || !tips[el.dataset.tip!]) {
      if (e.type === 'pointerover') setActive(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const half = Math.min(TIP_W, vw - 16) / 2;
    const center = r.left + r.width / 2;
    const x = Math.min(Math.max(center, half + 8), vw - half - 8);
    setActive({ key: el.dataset.tip!, x: x - b.left, arrow: center - x, y: r.top - b.top });
  };

  const tip = active ? tips[active.key] : null;

  return (
    <div ref={wrap} className="hover-tex relative" onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}>
      <div
        className="overflow-x-auto py-1"
        onPointerOver={show}
        onFocus={show}
        onClick={show}
        aria-describedby={tip ? tipId : undefined}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <AnimatePresence>
        {tip && active && (
          <motion.div
            key={active.key}
            id={tipId}
            role="tooltip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute z-20"
            style={{ left: active.x, top: active.y, width: TIP_W, maxWidth: 'calc(100vw - 16px)', translate: '-50% calc(-100% - 12px)' }}
          >
            <div className="border-2 border-station bg-paper px-4 py-3 text-left shadow-[4px_4px_0_var(--station)]">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                {tip.color && <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: tip.color }} />}
                {tip.title}
              </p>
              <p className="mt-1 text-sm leading-snug text-mut">{tip.body}</p>
            </div>
            <div
              className="relative -mt-[7px] h-3 w-3 rotate-45 border-r-2 border-b-2 border-acc bg-paper"
              style={{ left: `calc(50% - 6px + ${active.arrow}px)` }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
