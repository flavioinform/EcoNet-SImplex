'use client';

import type { MatrixModel, Sense } from '@/lib/model';
import { defaultMatrixModel } from '@/lib/model';

interface Props {
  matrix: MatrixModel;
  onChange: (m: MatrixModel) => void;
}

const senseOptions: Sense[] = ['<=', '>=', '='];
const senseSymbol: Record<Sense, string> = { '<=': '≤', '>=': '≥', '=': '=' };

export default function ModelTab({ matrix, onChange }: Props) {
  const { numVars, costs, rows } = matrix;

  function addColumn() {
    onChange({
      numVars: numVars + 1,
      costs: [...costs, 0],
      rows: rows.map((r) => ({ ...r, coefs: [...r.coefs, 0] })),
    });
  }

  function removeColumn(j: number) {
    if (numVars <= 1) return;
    onChange({
      numVars: numVars - 1,
      costs: costs.filter((_, idx) => idx !== j),
      rows: rows.map((r) => ({ ...r, coefs: r.coefs.filter((_, idx) => idx !== j) })),
    });
  }

  function addRow() {
    onChange({
      ...matrix,
      rows: [...rows, { coefs: new Array(numVars).fill(0), sense: '<=', rhs: 0 }],
    });
  }

  function removeRow(i: number) {
    if (rows.length <= 1) return;
    onChange({ ...matrix, rows: rows.filter((_, idx) => idx !== i) });
  }

  function updateCost(j: number, val: number) {
    const next = [...costs];
    next[j] = val;
    onChange({ ...matrix, costs: next });
  }

  function updateCoef(i: number, j: number, val: number) {
    const next = rows.map((r, idx) =>
      idx === i ? { ...r, coefs: r.coefs.map((c, jj) => (jj === j ? val : c)) } : r
    );
    onChange({ ...matrix, rows: next });
  }

  function updateSense(i: number, sense: Sense) {
    const next = rows.map((r, idx) => (idx === i ? { ...r, sense } : r));
    onChange({ ...matrix, rows: next });
  }

  function updateRhs(i: number, val: number) {
    const next = rows.map((r, idx) => (idx === i ? { ...r, rhs: val } : r));
    onChange({ ...matrix, rows: next });
  }

  const inputCls =
    'w-20 rounded border border-gray-300 bg-white px-2 py-1 text-right font-mono text-sm focus:border-[#1565C0] focus:outline-none';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          Define tu propio modelo: agrega o quita variables (columnas) y
          restricciones (filas), y edita cada coeficiente directamente en la
          tabla, igual que en TORA.
        </p>
        <button
          onClick={() => onChange(defaultMatrixModel())}
          className="whitespace-nowrap rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Restaurar modelo Eco-Net (Huara)
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="border-collapse text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Restricción</th>
              {Array.from({ length: numVars }).map((_, j) => (
                <th key={j} className="px-2 py-2 text-center font-medium">
                  <div className="flex items-center justify-center gap-1">
                    <span className="font-mono text-[#1565C0]">x{j + 1}</span>
                    <button
                      onClick={() => removeColumn(j)}
                      disabled={numVars <= 1}
                      title="Quitar columna"
                      className="rounded px-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ×
                    </button>
                  </div>
                </th>
              ))}
              <th className="px-2 py-2 text-center">
                <button
                  onClick={addColumn}
                  title="Agregar columna (variable)"
                  className="rounded-md bg-[#1565C0] px-2 py-1 text-xs font-semibold text-white hover:bg-[#0d47a1]"
                >
                  + col
                </button>
              </th>
              <th className="px-2 py-2 text-center font-medium">Relación</th>
              <th className="px-2 py-2 text-center font-medium">RHS</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-gray-200 bg-gray-50/60">
              <td className="px-3 py-2 font-medium text-gray-800">Costo (Z)</td>
              {costs.map((c, j) => (
                <td key={j} className="px-2 py-1.5 text-center">
                  <input
                    type="number"
                    value={c}
                    onChange={(e) => updateCost(j, Number(e.target.value))}
                    className={inputCls}
                  />
                </td>
              ))}
              <td colSpan={3} />
            </tr>

            {rows.map((row, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="px-3 py-2 text-gray-700">R{i + 1}</td>
                {row.coefs.map((c, j) => (
                  <td key={j} className="px-2 py-1.5 text-center">
                    <input
                      type="number"
                      value={c}
                      onChange={(e) => updateCoef(i, j, Number(e.target.value))}
                      className={inputCls}
                    />
                  </td>
                ))}
                <td />
                <td className="px-2 py-1.5 text-center">
                  <select
                    value={row.sense}
                    onChange={(e) => updateSense(i, e.target.value as Sense)}
                    className="rounded border border-gray-300 bg-white px-1 py-1 text-sm"
                  >
                    {senseOptions.map((s) => (
                      <option key={s} value={s}>
                        {senseSymbol[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-2 py-1.5 text-center">
                  <input
                    type="number"
                    value={row.rhs}
                    onChange={(e) => updateRhs(i, Number(e.target.value))}
                    className={inputCls}
                  />
                </td>
                <td className="px-2 py-1.5 text-center">
                  <button
                    onClick={() => removeRow(i)}
                    disabled={rows.length <= 1}
                    title="Quitar fila"
                    className="rounded px-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={addRow}
        className="rounded-md bg-[#1565C0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0d47a1]"
      >
        + Agregar restricción (fila)
      </button>

      <p className="text-xs text-gray-500">
        El objetivo siempre se minimiza (Z = Σ costo·x). Los valores iniciales
        corresponden al proyecto Eco-Net Huara y viven en{' '}
        <code className="rounded bg-gray-100 px-1 py-0.5">lib/model.ts</code>.
      </p>
    </div>
  );
}
