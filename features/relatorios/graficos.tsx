"use client";
import { useState } from "react";
import { formatarKz } from "@/lib/format";
import type { Semana } from "./dados";

const W = 340;
const H = 210;
const XL = 28;
const XR = 332;
const YT = 56;
const YB = 170;
const COL = (XR - XL) / 4;
const cx = (i: number) => XL + COL * (i + 0.5);

function dominio(valores: number[]) {
  let min = Math.min(0, ...valores);
  let max = Math.max(0, ...valores);
  if (max === min) max = min + 1;
  const folga = (max - min) * 0.1;
  if (max > 0) max += folga;
  if (min < 0) min -= folga;
  return { min, max, y: (v: number) => YB - ((v - min) / (max - min)) * (YB - YT) };
}

function Base({ y0, children }: { y0: number; children: React.ReactNode }) {
  const linhas = [0, 1, 2, 3].map((k) => YT + ((YB - YT) * k) / 3);
  return (
    <>
      {linhas.map((y) => (
        <line key={y} x1={XL} x2={XR} y1={y} y2={y} className="stroke-cinza" strokeWidth={1} />
      ))}
      <line x1={XL} x2={XL} y1={YT} y2={YB} className="stroke-cinza" strokeWidth={1} />
      <line x1={XL} x2={XR} y1={y0} y2={y0} className="stroke-carvao" strokeWidth={1} />
      {[0, 1, 2, 3].map((i) => (
        <text key={i} x={cx(i)} y={H - 12} textAnchor="middle" className="fill-carvao text-[11px]">{`Sem${i + 1}`}</text>
      ))}
      {children}
    </>
  );
}

function Cartao({ i, topo, linhas }: { i: number; topo: number; linhas: string[] }) {
  const larg = 128;
  const alt = 10 + linhas.length * 16;
  const x = Math.min(Math.max(cx(i) - larg / 2, 2), W - larg - 2);
  const y = Math.max(2, topo - alt - 8);
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={larg} height={alt} rx={8} className="fill-branco stroke-cinza" strokeWidth={1} />
      {linhas.map((t, k) => (
        <text key={k} x={x + 8} y={y + 18 + k * 16} className={k === 0 ? "fill-carvao text-[11px] font-semibold" : "fill-carvao text-[11px]"}>{t}</text>
      ))}
    </g>
  );
}

function Colunas({ onSel }: { onSel: (i: number) => void }) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={cx(i) - COL / 2} y={0} width={COL} height={YB + 10} fill="transparent" onClick={() => onSel(i)} onPointerDown={() => onSel(i)} style={{ cursor: "pointer" }} />
      ))}
    </>
  );
}

export function GraficoVendasLucro({ semanas }: { semanas: Semana[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const d = dominio(semanas.flatMap((s) => [s.vendas, s.lucro]));
  const pts = (f: (s: Semana) => number) => semanas.map((s, i) => `${cx(i)},${d.y(f(s))}`).join(" ");
  const s = sel !== null ? semanas[sel] : null;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-carvao">Vendas vs Lucro</h2>
        <ul className="flex items-center gap-4 text-xs text-carvao">
          <li className="flex items-center gap-1"><span aria-hidden className="inline-block size-2 rounded-full bg-carvao" />Vendas</li>
          <li className="flex items-center gap-1"><span aria-hidden className="inline-block size-2 rounded-full bg-verde" />Lucro</li>
        </ul>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vendas e Lucro por semana" className="h-auto w-full touch-manipulation">
        <Base y0={d.y(0)}>
          <polyline points={pts((x) => x.vendas)} fill="none" className="stroke-carvao" strokeWidth={2} strokeLinejoin="round" />
          <polyline points={pts((x) => x.lucro)} fill="none" className="stroke-verde" strokeWidth={2} strokeLinejoin="round" />
          {semanas.map((x, i) => (
            <g key={x.semana}>
              <circle cx={cx(i)} cy={d.y(x.vendas)} r={3} className="fill-carvao" stroke="#fff" strokeWidth={1} />
              <circle cx={cx(i)} cy={d.y(x.lucro)} r={3} className="fill-verde" stroke="#fff" strokeWidth={1} />
            </g>
          ))}
          <Colunas onSel={setSel} />
          {s && sel !== null && <Cartao i={sel} topo={Math.min(d.y(s.vendas), d.y(s.lucro))} linhas={[`Sem${sel + 1}`, `Vendas: ${formatarKz(s.vendas)}`, `Lucro: ${formatarKz(s.lucro)}`]} />}
        </Base>
      </svg>
    </div>
  );
}

function barra(x: number, base: number, topo: number, w: number, r: number) {
  const h = base - topo;
  const rr = Math.min(r, h, w / 2);
  return `M${x},${base} V${topo + rr} a${rr},${rr} 0 0 1 ${rr},${-rr} h${w - 2 * rr} a${rr},${rr} 0 0 1 ${rr},${rr} V${base} Z`;
}

export function GraficoDespesas({ semanas }: { semanas: Semana[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const d = dominio(semanas.map((s) => s.despesas));
  const s = sel !== null ? semanas[sel] : null;
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-carvao">Despesas</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Despesas por semana" className="h-auto w-full touch-manipulation">
        <Base y0={d.y(0)}>
          {semanas.map((x, i) => (x.despesas > 0 ? <path key={x.semana} d={barra(cx(i) - 12, d.y(0), d.y(x.despesas), 24, 6)} className="fill-carvao" /> : null))}
          <Colunas onSel={setSel} />
          {s && sel !== null && <Cartao i={sel} topo={d.y(s.despesas)} linhas={[`Sem${sel + 1}`, `Despesas: ${formatarKz(s.despesas)}`]} />}
        </Base>
      </svg>
    </div>
  );
}
