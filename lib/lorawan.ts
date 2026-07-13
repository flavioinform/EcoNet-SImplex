// Cálculo del tiempo de aire (time on air) de un paquete LoRa, según la
// fórmula estándar de Semtech (AN1200.13 "LoRa Modem Design Guide").
// Se usa para estimar la latencia real de cada salto radial de la simulación,
// en vez de un número aleatorio.

export interface LoRaParams {
  sf: number; // spreading factor (7-12)
  bwHz: number; // ancho de banda del canal, en Hz
  codingRate: number; // 1=4/5, 2=4/6, 3=4/7, 4=4/8
  preambleSymbols: number;
  payloadBytes: number;
  headerImplicit: boolean; // false = header explícito (H=0)
  crcEnabled: boolean;
  lowDataRateOptimize: boolean; // DE=1, obligatorio en SF11/SF12 con BW=125kHz
}

// Parámetros típicos de un enlace LoRaWAN rural de largo alcance —
// SF12/125kHz, como el que usa el proyecto Eco-Net Huara para maximizar
// cobertura a costa de tasa de datos. Payload de 20 bytes representa un
// mensaje corto de telemetría/estado.
export const RURAL_LORA_PARAMS: LoRaParams = {
  sf: 12,
  bwHz: 125000,
  codingRate: 1,
  preambleSymbols: 8,
  payloadBytes: 20,
  headerImplicit: false,
  crcEnabled: true,
  lowDataRateOptimize: true,
};

export function symbolDurationMs(params: LoRaParams): number {
  return (Math.pow(2, params.sf) / params.bwHz) * 1000;
}

// Airtime = tiempo de preámbulo + tiempo de payload (en símbolos LoRa).
export function timeOnAirMs(params: LoRaParams): number {
  const tSym = symbolDurationMs(params);
  const tPreamble = (params.preambleSymbols + 4.25) * tSym;

  const H = params.headerImplicit ? 1 : 0;
  const DE = params.lowDataRateOptimize ? 1 : 0;
  const CRC = params.crcEnabled ? 1 : 0;

  const numerator = 8 * params.payloadBytes - 4 * params.sf + 28 + 16 * CRC - 20 * H;
  const denominator = 4 * (params.sf - 2 * DE);

  const payloadSymbNb =
    8 + Math.max(Math.ceil(numerator / denominator) * (params.codingRate + 4), 0);

  const tPayload = payloadSymbNb * tSym;

  return tPreamble + tPayload;
}

// Latencia del enlace de respaldo (backbone LTE) entre gateways: un delay
// fijo de red móvil más un jitter pequeño, muy inferior al airtime LoRa.
export const BACKBONE_BASE_MS = 45;
export const BACKBONE_JITTER_MS = 20;

export function backboneLatencyMs(): number {
  return BACKBONE_BASE_MS + Math.random() * BACKBONE_JITTER_MS;
}
