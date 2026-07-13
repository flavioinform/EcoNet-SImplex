'use client';

import { useState } from 'react';
import { solveLP, type LPResult } from '@/lib/simplex';
import { formatCLP, type MatrixModel } from '@/lib/model';

interface Props {
  matrix: MatrixModel;
  result: LPResult | null;
  onResult: (r: LPResult) => void;
}

export default function SolveTab({ matrix, result, onResult }: Props) {
  const [loading, setLoading] = useState(false);

  function handleSolve() {
    setLoading(true);
    // Pequeño delay para que el spinner sea visible y no bloquee el render.
    setTimeout(() => {
      const r = solveLP(
        matrix.costs,
        matrix.rows.map((row) => row.coefs),
        matrix.rows.map((row) => row.rhs),
        matrix.numVars,
        matrix.rows.map((row) => row.sense)
      );
      onResult(r);
      setLoading(false);
    }, 300);
  }

  return (
    <div className="space-y-6">
      <button
        onClick={handleSolve}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-md bg-[#1565C0] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0d47a1] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        )}
        {loading ? 'Resolviendo…' : 'Resolver con Simplex'}
      </button>

      {!result && !loading && (
        <p className="text-sm text-gray-500">
          Presiona el botón para ejecutar el método Simplex de dos fases sobre el
          modelo definido en el Tab 1.
        </p>
      )}

      {result && result.status !== 'optimal' && (
        <div className="rounded-md border border-[#E65100]/30 bg-[#E65100]/10 px-4 py-3 text-sm text-[#E65100]">
          El modelo resultó {result.status === 'infeasible' ? 'infactible' : 'no acotado'}.
        </div>
      )}

      {result && result.status === 'optimal' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Costo total (Z)
              </div>
              <div className="mt-1 text-2xl font-semibold text-[#2E7D32]">
                {formatCLP(result.objValue)}
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Iteraciones
              </div>
              <div className="mt-1 text-2xl font-semibold text-gray-900">
                {result.iterations}
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Estado
              </div>
              <div className="mt-1 text-2xl font-semibold text-[#2E7D32]">Óptimo</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="px-4 py-2 font-medium">Variable</th>
                  <th className="px-4 py-2 font-medium text-right">Costo</th>
                  <th className="px-4 py-2 font-medium text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {result.solution.map((val, i) => {
                  const activo = Math.round(val) === 1;
                  return (
                    <tr key={i} className="border-t border-gray-100">
                      <td className="px-4 py-2 font-mono text-[#1565C0]">x{i + 1}</td>
                      <td className="px-4 py-2 text-right font-mono text-gray-600">
                        {formatCLP(matrix.costs[i] ?? 0)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <span
                          className={[
                            'inline-block rounded px-2 py-0.5 font-mono text-xs font-semibold',
                            activo
                              ? 'bg-[#2E7D32]/10 text-[#2E7D32]'
                              : 'bg-gray-100 text-gray-500',
                          ].join(' ')}
                        >
                          {Math.round(val)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
