'use client';

import { useMemo, useRef, useState } from 'react';
import type { LPResult } from '@/lib/simplex';
import { localidades, coberturaGateway, nombresVar } from '@/lib/model';
import { RURAL_LORA_PARAMS, timeOnAirMs, backboneLatencyMs } from '@/lib/lorawan';

interface Props {
  result: LPResult | null;
}

interface NodePos {
  x: number;
  y: number;
  label: string;
}

interface Hop {
  text: string;
  ms: number;
}

const VIEW_W = 800;
const VIEW_H = 340;
const GW_Y = 90;
const LOC_Y = 270;

export default function SimulateTab({ result }: Props) {
  const [origin, setOrigin] = useState(localidades[0]);
  const [dest, setDest] = useState(localidades[1]);
  const [log, setLog] = useState<Hop[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dotPos, setDotPos] = useState<{ x: number; y: number } | null>(null);
  const [animating, setAnimating] = useState(false);
  const rafRef = useRef<number | null>(null);

  const solved = !!result && result.status === 'optimal';

  const activeGatewayIdxs = useMemo(() => {
    if (!solved || !result) return [];
    return Object.keys(coberturaGateway)
      .map(Number)
      .filter((idx) => Math.round(result.solution[idx] ?? 0) === 1);
  }, [solved, result]);

  const networkCompatible = solved && activeGatewayIdxs.length > 0;

  const { gatewayPos, localidadPos } = useMemo(() => {
    const gwPos: Record<number, NodePos> = {};
    const n = activeGatewayIdxs.length || 1;
    activeGatewayIdxs.forEach((idx, i) => {
      const x = n === 1 ? VIEW_W / 2 : 200 + i * (VIEW_W - 400);
      gwPos[idx] = { x, y: GW_Y, label: nombresVar[idx] };
    });

    const locPos: Record<string, NodePos> = {};
    const spacing = VIEW_W / (localidades.length + 1);
    localidades.forEach((loc, i) => {
      locPos[loc] = { x: spacing * (i + 1), y: LOC_Y, label: loc };
    });

    return { gatewayPos: gwPos, localidadPos: locPos };
  }, [activeGatewayIdxs]);

  function gatewayForLocalidad(loc: string): number | null {
    for (const idx of activeGatewayIdxs) {
      if (coberturaGateway[idx]?.includes(loc)) return idx;
    }
    return null;
  }

  function handleSend() {
    setError(null);
    setLog([]);

    if (!solved) {
      setError('Primero debes resolver el modelo en la pestaña "Resolver con Simplex".');
      return;
    }
    if (!networkCompatible) {
      setError(
        'Esta simulación asume el modelo Eco-Net original (x1 y x3 como gateways). Restaura ese modelo en el Tab 1 para verla.'
      );
      return;
    }
    if (origin === dest) {
      setError('El origen y el destino no pueden ser la misma localidad.');
      return;
    }

    const gwOrigin = gatewayForLocalidad(origin);
    const gwDest = gatewayForLocalidad(dest);
    if (gwOrigin === null || gwDest === null) {
      setError('No hay cobertura de gateway disponible para completar esta ruta.');
      return;
    }

    const waypoints: NodePos[] = [localidadPos[origin]];
    const hops: Hop[] = [];
    const toaMs = timeOnAirMs(RURAL_LORA_PARAMS);

    waypoints.push(gatewayPos[gwOrigin]);
    hops.push({
      text: `${origin} → ${gatewayPos[gwOrigin].label} (LoRa SF${RURAL_LORA_PARAMS.sf}/${RURAL_LORA_PARAMS.bwHz / 1000}kHz)`,
      ms: toaMs,
    });

    if (gwOrigin !== gwDest) {
      const bbMs = backboneLatencyMs();
      waypoints.push(gatewayPos[gwDest]);
      hops.push({
        text: `${gatewayPos[gwOrigin].label} → ${gatewayPos[gwDest].label} (backbone LTE)`,
        ms: bbMs,
      });
    }

    waypoints.push(localidadPos[dest]);
    hops.push({
      text: `${gatewayPos[gwDest].label} → ${dest} (LoRa SF${RURAL_LORA_PARAMS.sf}/${RURAL_LORA_PARAMS.bwHz / 1000}kHz)`,
      ms: toaMs,
    });

    setLog(hops);
    animateAlongPath(waypoints);
  }

  function animateAlongPath(waypoints: NodePos[]) {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setAnimating(true);

    const segments: { from: NodePos; to: NodePos; length: number }[] = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const from = waypoints[i];
      const to = waypoints[i + 1];
      segments.push({ from, to, length: Math.hypot(to.x - from.x, to.y - from.y) });
    }
    const totalLength = segments.reduce((s, seg) => s + seg.length, 0) || 1;
    const durationMs = 1300;
    const start = performance.now();

    function step(now: number) {
      const elapsed = now - start;
      const t = Math.min(elapsed / durationMs, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const distTravelled = eased * totalLength;

      let acc = 0;
      let point = waypoints[waypoints.length - 1];
      for (const seg of segments) {
        if (distTravelled <= acc + seg.length || seg === segments[segments.length - 1]) {
          const segT = seg.length === 0 ? 1 : Math.min((distTravelled - acc) / seg.length, 1);
          point = {
            x: seg.from.x + (seg.to.x - seg.from.x) * segT,
            y: seg.from.y + (seg.to.y - seg.from.y) * segT,
            label: '',
          };
          break;
        }
        acc += seg.length;
      }

      setDotPos({ x: point.x, y: point.y });

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setAnimating(false);
      }
    }

    rafRef.current = requestAnimationFrame(step);
  }

  const latenciaMs = useMemo(() => log.reduce((sum, hop) => sum + hop.ms, 0), [log]);

  return (
    <div className="space-y-6">
      {!solved && (
        <div className="rounded-md border border-[#E65100]/30 bg-[#E65100]/10 px-4 py-3 text-sm text-[#E65100]">
          Resuelve el modelo en la pestaña &quot;Resolver con Simplex&quot; antes de simular
          mensajes.
        </div>
      )}

      {solved && !networkCompatible && (
        <div className="rounded-md border border-[#E65100]/30 bg-[#E65100]/10 px-4 py-3 text-sm text-[#E65100]">
          El modelo actual no activa los gateways x1/x3 del proyecto Eco-Net, así
          que no hay una red que simular. Restaura el modelo original en el Tab 1
          (botón &quot;Restaurar modelo Eco-Net (Huara)&quot;) para ver la simulación.
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full" role="img" aria-label="Diagrama de red">
          {activeGatewayIdxs.length === 2 && (
            <line
              x1={gatewayPos[activeGatewayIdxs[0]].x}
              y1={gatewayPos[activeGatewayIdxs[0]].y}
              x2={gatewayPos[activeGatewayIdxs[1]].x}
              y2={gatewayPos[activeGatewayIdxs[1]].y}
              stroke="#9e9e9e"
              strokeWidth={2}
              strokeDasharray="6 6"
            />
          )}

          {localidades.map((loc) => {
            const gwIdx = gatewayForLocalidad(loc);
            if (gwIdx === null || !networkCompatible) return null;
            const p1 = localidadPos[loc];
            const p2 = gatewayPos[gwIdx];
            return (
              <line
                key={loc}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#90caf9"
                strokeWidth={2}
              />
            );
          })}

          {solved &&
            activeGatewayIdxs.map((idx) => {
              const p = gatewayPos[idx];
              return (
                <g key={idx}>
                  <rect
                    x={p.x - 16}
                    y={p.y - 16}
                    width={32}
                    height={32}
                    rx={6}
                    fill="#2E7D32"
                  />
                  <text
                    x={p.x}
                    y={p.y + 36}
                    textAnchor="middle"
                    fontSize={11}
                    fill="#1a1a1a"
                    fontWeight={600}
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}

          {localidades.map((loc) => {
            const p = localidadPos[loc];
            return (
              <g key={loc}>
                <circle cx={p.x} cy={p.y} r={14} fill="#1565C0" />
                <text
                  x={p.x}
                  y={p.y + 30}
                  textAnchor="middle"
                  fontSize={11}
                  fill="#1a1a1a"
                >
                  {loc}
                </text>
              </g>
            );
          })}

          {dotPos && (
            <circle cx={dotPos.x} cy={dotPos.y} r={7} fill="#E65100" stroke="#fff" strokeWidth={2} />
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Origen</label>
          <select
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {localidades.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Destino</label>
          <select
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          >
            {localidades.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSend}
          disabled={animating}
          className="rounded-md bg-[#1565C0] px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0d47a1] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Enviar mensaje
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-[#E65100]/30 bg-[#E65100]/10 px-4 py-3 text-sm text-[#E65100]">
          {error}
        </div>
      )}

      {log.length > 0 && !error && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-gray-900">Ruta del mensaje</h3>
          <ol className="space-y-1 text-sm text-gray-700">
            {log.map((hop, i) => (
              <li key={i} className="flex justify-between gap-4 font-mono text-xs sm:text-sm">
                <span>
                  {i + 1}. {hop.text}
                </span>
                <span className="whitespace-nowrap text-gray-500">
                  {hop.ms.toFixed(1)} ms
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-gray-500">
            Latencia total estimada (tiempo de aire LoRa + backbone):{' '}
            <span className="font-semibold text-gray-700">
              {(latenciaMs / 1000).toFixed(2)} s
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
