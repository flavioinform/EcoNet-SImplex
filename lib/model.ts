// Configuración del modelo de Programación Lineal Entera.
// Editar aquí los costos, restricciones y coeficientes del proyecto Eco-Net.

export const costos = [75000, 75000, 75000, 60000, 85000, 120000, 120000, 45000, 45000, 95000];

export const nombresVar = [
  'Gateway Cerro Mamilla',
  'Gateway Cruce A-16',
  'Gateway Quebrada Honda',
  'Repetidor intermedio',
  'Enlace LTE de respaldo',
  'Antena alta ganancia (x1)',
  'Antena alta ganancia (x3)',
  'Panel solar refuerzo (x1)',
  'Panel solar refuerzo (x3)',
  'Batería extendida',
];

export const A = [
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  costos,
  [1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
];

export const b = [1, 1, 1, 1, 1, 500000, 2];

export const senses: ('<=' | '>=' | '=')[] = ['>=', '>=', '>=', '>=', '>=', '<=', '<='];

export const nombresRestricciones = [
  'Municipio',
  'Posta Salud',
  'Escuela',
  'Com. Aiquina',
  'Com. Camiña',
  'Presupuesto',
  'Mantención',
];

// Localidades cubiertas por cada gateway (para el diagrama de red del Tab 3).
// Los índices de gateway se refieren a x1 (índice 0) y x3 (índice 2).
export const localidades = [
  'Municipio',
  'Posta de Salud',
  'Escuela',
  'Comunidad Aiquina',
  'Comunidad Camiña',
];

export const coberturaGateway: Record<number, string[]> = {
  0: ['Municipio', 'Posta de Salud', 'Escuela'], // x1: Gateway Cerro Mamilla
  2: ['Comunidad Aiquina', 'Comunidad Camiña'], // x3: Gateway Quebrada Honda
};

export function formatCLP(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-CL');
}

// Modelo editable estilo TORA: filas (restricciones) y columnas (variables)
// que el usuario puede agregar, quitar y editar libremente desde el Tab 1.

export type Sense = '<=' | '>=' | '=';

export interface MatrixRow {
  coefs: number[];
  sense: Sense;
  rhs: number;
}

export interface MatrixModel {
  numVars: number;
  costs: number[];
  rows: MatrixRow[];
}

export function defaultMatrixModel(): MatrixModel {
  return {
    numVars: costos.length,
    costs: [...costos],
    rows: A.map((coefs, i) => ({ coefs: [...coefs], sense: senses[i], rhs: b[i] })),
  };
}
