import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props {
  id: string;
  kicker?: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  /** Revelación al entrar en pantalla (una por sección). */
  reveal?: boolean;
  wide?: boolean;
}

export function Squiggle({ className = '' }: { className?: string }) {
  return <span className={`door-bar mt-3 block h-1.5 w-16 bg-signal ${className}`} aria-hidden="true" />;
}

export function Section({ id, kicker, title, lead, children, reveal = true, wide }: Props) {
  const reduced = useReducedMotion();
  const body = (
    <>
      <header className="mb-8">
        {kicker && <p className="mb-3 text-base font-medium text-mut">{kicker}</p>}
        <h2 id={`${id}-t`} className="max-w-3xl text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl">{title}</h2>
        {lead && <div className="mt-4 max-w-3xl text-lg leading-relaxed text-mut">{lead}</div>}
      </header>
      {children}
    </>
  );
  const cls = `mx-auto px-5 py-20 sm:py-28 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`;
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-20">
      {reveal ? (
        <motion.div
          className={cls}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: 'easeOut' }}
        >
          {body}
        </motion.div>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </section>
  );
}
