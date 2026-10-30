import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

const LINKS = [
  ['contexto', 'Contexto'],
  ['datos', 'Datos'],
  ['actual', 'Modelo actual'],
  ['propuesta-1', 'M/M/2'],
  ['propuesta-2', 'M/D/1'],
  ['costos', 'Costos'],
  ['conclusiones', 'Conclusiones'],
] as const;

const SECTIONS = ['inicio', ...LINKS.map(([id]) => id)];

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  const toggle = () => {
    setDark((d) => {
      localStorage.setItem('theme', d ? 'light' : 'dark');
      return !d;
    });
  };
  return { dark, toggle };
}

function useCurrentSection() {
  const [current, setCurrent] = useState('inicio');
  useEffect(() => {
    const nodes = SECTIONS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const seen = new Map<string, number>();
    const pick = () => {
      let best = 'inicio';
      let score = -1;
      for (const [id, ratio] of seen) {
        if (ratio > score) {
          score = ratio;
          best = id;
        }
      }
      setCurrent(best);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        pick();
      },
      { rootMargin: '-15% 0px -55% 0px', threshold: [0, 0.15, 0.4] },
    );
    nodes.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return current;
}

export function Header() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const { dark, toggle } = useTheme();
  const current = useCurrentSection();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  const linkClass = (id: string) =>
    `px-2 py-1 text-sm ${current === id ? 'text-ink shadow-[inset_0_-2px_0_var(--signal)]' : 'text-mut hover:text-ink'}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/90 backdrop-blur-md">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-2 focus:bg-paper focus:px-3 focus:py-1">
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-5">
        <a href="#inicio" className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ink">
          <span className="inline-block h-4 w-2.5 bg-signal" aria-hidden="true" />
          Colas · Metro Poblado
        </a>
        <nav aria-label="Secciones" className="hidden flex-1 justify-end gap-0.5 lg:flex">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={linkClass(id)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="ml-auto border border-line px-2.5 py-1 text-sm text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="menu-secciones"
          onClick={() => setOpen((v) => !v)}
        >
          Secciones
        </button>
        <button
          type="button"
          onClick={toggle}
          className="border border-line bg-paper px-2.5 py-1 text-sm text-ink hover:border-ink lg:ml-1"
          aria-label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {dark ? 'Claro' : 'Oscuro'}
        </button>
      </div>
      {open && (
        <nav id="menu-secciones" aria-label="Secciones" className="border-t border-line bg-paper px-5 py-3 lg:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col">
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={`inline-block py-2 ${linkClass(id)}`} onClick={() => setOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <motion.div className="h-1 origin-left bg-signal" style={{ scaleX }} aria-hidden="true" />
    </header>
  );
}
