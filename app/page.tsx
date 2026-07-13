'use client';

import { useState } from 'react';
import type { LPResult } from '@/lib/simplex';
import { defaultMatrixModel, type MatrixModel } from '@/lib/model';
import ModelTab from '@/components/ModelTab';
import SolveTab from '@/components/SolveTab';
import SimulateTab from '@/components/SimulateTab';

type TabId = 'modelo' | 'resolver' | 'simular';

const TABS: { id: TabId; label: string }[] = [
  { id: 'modelo', label: 'Modelo y matriz' },
  { id: 'resolver', label: 'Resolver con Simplex' },
  { id: 'simular', label: 'Simular mensajes' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>('modelo');
  const [matrix, setMatrix] = useState<MatrixModel>(defaultMatrixModel());
  const [result, setResult] = useState<LPResult | null>(null);

  function handleMatrixChange(m: MatrixModel) {
    setMatrix(m);
    setResult(null);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
          Eco-Net Simplex Simulator
        </h1>
        <p className="mt-1 text-sm text-gray-600 sm:text-base">
          Optimización de red LoRaWAN rural — Huara, Región de Tarapacá, Chile
        </p>
      </header>

      <nav className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-0">
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'rounded-t-md border-b-2 px-4 py-2 text-sm font-medium transition-colors sm:text-base',
                isActive
                  ? 'border-[#1565C0] text-[#1565C0]'
                  : 'border-transparent text-gray-500 hover:text-gray-800',
              ].join(' ')}
              aria-selected={isActive}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <section>
        {activeTab === 'modelo' && (
          <ModelTab matrix={matrix} onChange={handleMatrixChange} />
        )}
        {activeTab === 'resolver' && (
          <SolveTab matrix={matrix} result={result} onResult={setResult} />
        )}
        {activeTab === 'simular' && <SimulateTab result={result} />}
      </section>
    </main>
  );
}
