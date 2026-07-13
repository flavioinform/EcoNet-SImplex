// Simplex de dos fases, implementado a mano (sin librerías externas de optimización).

export interface LPResult {
  status: 'optimal' | 'infeasible' | 'unbounded';
  solution: number[];
  objValue: number;
  iterations: number;
}

export function solveLP(
  costReal: number[],
  A: number[][],
  b: number[],
  numRealVars: number,
  senses: ('<=' | '>=' | '=')[]
): LPResult {
  const m = A.length;
  let colNames: string[] = [];
  for (let i = 0; i < numRealVars; i++) colNames.push('x' + (i + 1));

  let slackCols: (number | null)[] = [];
  for (let i = 0; i < m; i++) {
    if (senses[i] === '<=') {
      colNames.push('s' + (i + 1));
      slackCols.push(colNames.length - 1);
    } else if (senses[i] === '>=') {
      colNames.push('e' + (i + 1));
      slackCols.push(colNames.length - 1);
    } else {
      slackCols.push(null);
    }
  }
  const numVars = colNames.length;

  let rows: { coefs: number[]; rhs: number }[] = [];
  for (let i = 0; i < m; i++) {
    let row = new Array(numVars).fill(0);
    for (let j = 0; j < numRealVars; j++) row[j] = A[i][j];
    if (slackCols[i] !== null) row[slackCols[i]!] = senses[i] === '<=' ? 1 : -1;
    rows.push({ coefs: row, rhs: b[i] });
  }

  let artCols: (number | null)[] = [];
  for (let i = 0; i < m; i++) {
    if (senses[i] === '>=' || senses[i] === '=') {
      colNames.push('a' + (i + 1));
      artCols.push(colNames.length - 1);
    } else {
      artCols.push(null);
    }
  }
  const totalVars = colNames.length;

  let tableau: number[][] = [];
  for (let i = 0; i < m; i++) {
    let row = new Array(totalVars).fill(0);
    for (let j = 0; j < rows[i].coefs.length; j++) row[j] = rows[i].coefs[j];
    if (artCols[i] !== null) row[artCols[i]!] = 1;
    row.push(rows[i].rhs);
    tableau.push(row);
  }

  let basis: number[] = [];
  for (let i = 0; i < m; i++) basis.push(artCols[i] !== null ? artCols[i]! : slackCols[i]!);

  function computeZRow(costRow: number[]): number[] {
    let z = new Array(totalVars + 1).fill(0);
    for (let i = 0; i < m; i++) {
      const cb = costRow[basis[i]] || 0;
      if (cb !== 0) for (let j = 0; j <= totalVars; j++) z[j] += cb * tableau[i][j];
    }
    for (let j = 0; j < totalVars; j++) z[j] -= costRow[j] || 0;
    return z;
  }

  function pivot(pr: number, pc: number) {
    const pv = tableau[pr][pc];
    for (let j = 0; j <= totalVars; j++) tableau[pr][j] /= pv;
    for (let i = 0; i < m; i++) {
      if (i !== pr) {
        const f = tableau[i][pc];
        if (Math.abs(f) > 1e-12) {
          for (let j = 0; j <= totalVars; j++) tableau[i][j] -= f * tableau[pr][j];
        }
      }
    }
    basis[pr] = pc;
  }

  function runPhase(costRow: number[], allowed: Set<number> | null): { status: string; iters: number } {
    let iters = 0;
    while (iters < 200) {
      const z = computeZRow(costRow);
      let pc = -1, best = 1e-7;
      for (let j = 0; j < totalVars; j++) {
        if (!allowed || allowed.has(j)) {
          if (z[j] > best) { best = z[j]; pc = j; }
        }
      }
      if (pc === -1) break;
      let pr = -1, minR = Infinity;
      for (let i = 0; i < m; i++) {
        if (tableau[i][pc] > 1e-9) {
          const r = tableau[i][totalVars] / tableau[i][pc];
          if (r < minR - 1e-9) { minR = r; pr = i; }
        }
      }
      if (pr === -1) return { status: 'unbounded', iters };
      pivot(pr, pc);
      iters++;
    }
    return { status: 'optimal', iters };
  }

  let totalIters = 0;
  const hasArt = artCols.some((a) => a !== null);

  if (hasArt) {
    let p1 = new Array(totalVars).fill(0);
    artCols.forEach((a) => { if (a !== null) p1[a] = 1; });
    const r1 = runPhase(p1, null);
    totalIters += r1.iters;

    let sumArt = 0;
    for (let i = 0; i < m; i++) if (artCols.includes(basis[i])) sumArt += tableau[i][totalVars];
    if (sumArt > 1e-6) return { status: 'infeasible', solution: [], objValue: 0, iterations: totalIters };

    let allowed = new Set<number>();
    for (let j = 0; j < totalVars; j++) if (!artCols.includes(j)) allowed.add(j);

    let p2 = new Array(totalVars).fill(0);
    for (let j = 0; j < numRealVars; j++) p2[j] = costReal[j] || 0;
    const r2 = runPhase(p2, allowed);
    totalIters += r2.iters;
  } else {
    let p2 = new Array(totalVars).fill(0);
    for (let j = 0; j < numRealVars; j++) p2[j] = costReal[j] || 0;
    const r2 = runPhase(p2, null);
    totalIters += r2.iters;
  }

  let solution = new Array(numRealVars).fill(0);
  for (let i = 0; i < m; i++) if (basis[i] < numRealVars) solution[basis[i]] = tableau[i][totalVars];

  let objValue = 0;
  for (let j = 0; j < numRealVars; j++) objValue += (costReal[j] || 0) * solution[j];

  return { status: 'optimal', solution, objValue, iterations: totalIters };
}
