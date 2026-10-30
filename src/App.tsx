import { useState } from 'react';
import type { Costs } from './domain/report';
import { Header } from './ui/Header';
import { Conclusions, CostsSection, Footer } from './sections/Closing';
import { Measurement, Parameters } from './sections/Data';
import { Hero, Kendall, Objective, Place, Problem } from './sections/Intro';
import { Analysis, CurrentModel, Proposal1, Proposal2 } from './sections/Models';

export default function App() {
  const [costs, setCosts] = useState<Costs>({ cs: 5500, ckGuard: 20000, ckTurnstile: 20000 });
  return (
    <>
      <Header />
      <main id="contenido">
        <Hero />
        <Problem />
        <Place />
        <Objective />
        <Kendall />
        <Measurement />
        <Parameters />
        <CurrentModel costs={costs} />
        <Analysis />
        <Proposal1 costs={costs} />
        <Proposal2 costs={costs} />
        <CostsSection costs={costs} setCosts={setCosts} />
        <Conclusions />
      </main>
      <Footer />
    </>
  );
}
