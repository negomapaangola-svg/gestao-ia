"use client";
import { useState } from "react";
import { formatarKz } from "@/lib/format";
import { Amostra } from "./metricas";
import type { Ponto } from "./dados";

const W = 340;
const H = 240;
const XL = 48;
const XR = 336;
const YT = 60;
const YB = 200;
const cx = (i: number, n: number) => XL + ((XR - XL) / n) * (i + 0.5);

type Escala = { y: (v: number) => number; ticks: number[] };

// Passo "redondo" (1, 2, 5 x 10^k) para a escala ter no maximo cerca de 5 valores.
function passo(intervalo: number) {
  const alvo = intervalo / 4;
  const p = 10 ** Math.floor(Math.log10(alvo));
  const f = alvo / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// A escala inclui sempre o zero. Sem dados ou so com zeros, mostra apenas o zero.
function dominio(valores: number[]): Escala {
  const lo = Math.min(0, ...valores);
  const hi = Math.max(0, ...valores);
  if (hi === lo) return { y: () => YB, ticks: [0] };
  const s = passo(hi - lo);
  const min = Math.floor(lo / s) * s;
  const max = Math.ceil(hi / s) * s;
  const total = Math.round((max - min) / s);
  const ticks = Array.from({ length: total + 1 }, (_, k) => Number((min + k * s).toFixed(6)));
  return { y: (v: number) => YB - ((v - min) / (max - min)) * (YB - YT), ticks };
}

function curto(x: number) {
  return Number(x.toFixed(1)).toString().replace(".", ",");
}

// Rotulo compacto da escala; o valor exato aparece ao tocar no ponto e na tabela para leitores de ecra.
function abreviar(v: number) {
  const a = Math.abs(v);
  const sinal = v < 0 ? "-" : "";
  if (a >= 1_000_000) return `${sinal}${curto(a / 1_000_000)} M`;
  if (a >= 1_000) return `${sinal}${curto(a / 1_000)} mil`;
  return `${sinal}${Math.round(a)}`;
}

function Base({ rotulos, escala, children }: { rotulos: string[]; escala: Escala; children: React.ReactNode }) {
  const n = rotulos.length;
  return (
    <>
      <text x={XL - 6} y={YT - 16} textAnchor="end" className="fill-carvao text-[11px] font-semibold">Kz</text>
      {escala.ticks.map((t) => (
        <g key={t}>
          <line x1={XL} x2={XR} y1={escala.y(t)} y2={escala.y(t)} className="stroke-cinza" strokeWidth={1} />
          <text x={XL - 6} y={escala.y(t)} dy="0.32em" textAnchor="end" className="fill-carvao text-[11px] tabular-nums">{abreviar(t)}</text>
        </g>
      ))}
      <line x1={XL} x2={XL} y1={YT} y2={YB} className="stroke-cinza" strokeWidth={1} />
      <line x1={XL} x2={XR} y1={escala.y(0)} y2={escala.y(0)} className="stroke-carvao" strokeWidth={1} />
      {rotulos.map((r, i) => (
        <text key={`${r}-${i}`} x={cx(i, n)} y={H - 12} textAnchor="middle" className="fill-carvao text-[11px]">{r}</text>
      ))}
      {children}
    </>
  );
}

function Cartao({ x, topo, linhas }: { x: number; topo: number; linhas: string[] }) {
  const larg = 132;
  const alt = 10 + linhas.length * 16;
  const px = Math.min(Math.max(x - larg / 2, 2), W - larg - 2);
  const py = Math.max(2, topo - alt - 8);
  return (
    <g pointerEvents="none">
      <rect x={px} y={py} width={larg} height={alt} rx={8} className="fill-branco stroke-cinza" strokeWidth={1} />
      {linhas.map((t, k) => (
        <text key={k} x={px + 8} y={py + 18 + k * 16} className={k === 0 ? "fill-carvao text-[11px] font-semibold" : "fill-carvao text-[11px]"}>{t}</text>
      ))}
    </g>
  );
}

// Uma unica area de toque cobre o grafico todo: o toque escolhe o ponto com dados mais proximo na horizontal.
// Usa click (toque curto) para nao selecionar ao fazer scroll.
function Colunas({ n, ativos, onSel }: { n: number; ativos: boolean[]; onSel: (i: number) => void }) {
  function aoTocar(e: React.MouseEvent<SVGRectElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    if (r.width === 0 || n === 0) return;
    const bruto = Math.floor(((e.clientX - r.left) / r.width) * n);
    const i = Math.min(n - 1, Math.max(0, bruto));
    let melhor = -1;
    for (let j = 0; j < n; j++) {
      if (ativos[j] && (melhor === -1 || Math.abs(j - i) < Math.abs(melhor - i))) melhor = j;
    }
    if (melhor !== -1) onSel(melhor);
  }
  return <rect x={XL} y={0} width={XR - XL} height={YB + 10} fill="transparent" onClick={aoTocar} style={{ cursor: "pointer" }} />;
}

// Os valores do grafico em texto, so para leitores de ecra.
function TabelaValores({ legenda, colunas, linhas }: { legenda: string; colunas: string[]; linhas: string[][] }) {
  return (
    <table className="sr-only">
      <caption>{legenda}</caption>
      <thead>
        <tr>
          {colunas.map((c) => (
            <th key={c} scope="col">{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {linhas.map((l, i) => (
          <tr key={i}>
            {l.map((v, k) => (k === 0 ? <th key={k} scope="row">{v}</th> : <td key={k}>{v}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const kz = (v: number | null) => (v === null ? "Sem dados" : formatarKz(v));

// O grafico ocupa quase toda a largura do cartao: a margem negativa devolve parte do enchimento; titulo e legenda mantem o recuo.
// Lucro: linha cheia teal. Vendas: linha tracejada na cor do texto, com ponto vazado. Legenda abaixo.
export function GraficoVendasLucro({ serie }: { serie: Ponto[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const n = serie.length;
  const pts = serie.map((p, i) => ({ p, i })).filter(({ p }) => p.vendas !== null && p.lucro !== null);
  const d = dominio(pts.flatMap(({ p }) => [p.vendas as number, p.lucro as number]));
  const linha = (f: (p: Ponto) => number) => pts.map(({ p, i }) => `${cx(i, n)},${d.y(f(p))}`).join(" ");
  const s = sel !== null ? serie[sel] : null;
  return (
    <div className="-mx-3">
      <h2 className="mb-2 px-3 text-sm font-semibold text-carvao">Vendas vs Lucro</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Vendas (linha tracejada) e Lucro (linha cheia) no periodo. Os valores estão na tabela a seguir." className="h-auto w-full touch-manipulation">
        <Base rotulos={serie.map((p) => p.rotulo)} escala={d}>
          <polyline points={linha((p) => p.vendas as number)} fill="none" className="stroke-carvao" strokeWidth={2} strokeDasharray="6 4" strokeLinejoin="round" />
          <polyline points={linha((p) => p.lucro as number)} fill="none" className="stroke-verde" strokeWidth={2} strokeLinejoin="round" />
          {pts.map(({ p, i }) => (
            <g key={i}>
              <circle cx={cx(i, n)} cy={d.y(p.vendas as number)} r={3} className="fill-branco stroke-carvao" strokeWidth={1.5} />
              <circle cx={cx(i, n)} cy={d.y(p.lucro as number)} r={3} className="fill-verde stroke-branco" strokeWidth={1} />
            </g>
          ))}
          <Colunas n={n} ativos={serie.map((p) => p.vendas !== null && p.lucro !== null)} onSel={setSel} />
          {s && sel !== null && s.vendas !== null && s.lucro !== null && (
            <Cartao x={cx(sel, n)} topo={Math.min(d.y(s.vendas), d.y(s.lucro))} linhas={[s.titulo, `Vendas: ${formatarKz(s.vendas)}`, `Lucro: ${formatarKz(s.lucro)}`]} />
          )}
        </Base>
      </svg>
      <TabelaValores legenda="Vendas e Lucro por período" colunas={["Período", "Vendas", "Lucro"]} linhas={serie.map((p) => [p.titulo, kz(p.vendas), kz(p.lucro)])} />
      <ul className="mt-2 flex items-center justify-center gap-6 px-3 text-xs text-carvao">
        <li className="flex items-center gap-2"><Amostra tipo="vendas" />Vendas (tracejada)</li>
        <li className="flex items-center gap-2"><Amostra tipo="lucro" />Lucro (cheia)</li>
      </ul>
    </div>
  );
}

function barra(x: number, base: number, topo: number, w: number, r: number) {
  const h = base - topo;
  const rr = Math.min(r, h, w / 2);
  return `M${x},${base} V${topo + rr} a${rr},${rr} 0 0 1 ${rr},${-rr} h${w - 2 * rr} a${rr},${rr} 0 0 1 ${rr},${rr} V${base} Z`;
}

// Despesas: barras em carvao a 40% (despesa nao e prejuizo, por isso sem vermelho).
export function GraficoDespesas({ serie }: { serie: Ponto[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const n = serie.length;
  const d = dominio(serie.flatMap((p) => (p.despesas === null ? [] : [p.despesas])));
  const s = sel !== null ? serie[sel] : null;
  const larg = Math.min(24, ((XR - XL) / n) * 0.8);
  return (
    <div className="-mx-3">
      <h2 className="mb-2 px-3 text-sm font-semibold text-carvao">Despesas</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Despesas no período. Os valores estão na tabela a seguir." className="h-auto w-full touch-manipulation">
        <Base rotulos={serie.map((p) => p.rotulo)} escala={d}>
          {serie.map((p, i) => (p.despesas !== null && p.despesas > 0 ? <path key={i} d={barra(cx(i, n) - larg / 2, d.y(0), d.y(p.despesas), larg, 6)} className="fill-carvao" fillOpacity={0.4} /> : null))}
          <Colunas n={n} ativos={serie.map((p) => p.despesas !== null)} onSel={setSel} />
          {s && sel !== null && s.despesas !== null && <Cartao x={cx(sel, n)} topo={d.y(s.despesas)} linhas={[s.titulo, `Despesas: ${formatarKz(s.despesas)}`]} />}
        </Base>
      </svg>
      <TabelaValores legenda="Despesas por período" colunas={["Período", "Despesas"]} linhas={serie.map((p) => [p.titulo, kz(p.despesas)])} />
    </div>
  );
}
