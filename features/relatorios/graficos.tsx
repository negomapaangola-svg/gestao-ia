import type { Semana } from "./dados";

const L = 320;
const A = 150;
const X0 = 24;
const X1 = 296;
const Y0 = 12;
const Y1 = 118;
const x = (i: number) => X0 + (i * (X1 - X0)) / 3;

function escala(valores: number[]) {
  const min = Math.min(0, ...valores);
  const max = Math.max(1, ...valores);
  return (v: number) => Y1 - ((v - min) / (max - min)) * (Y1 - Y0);
}

function Eixo({ n }: { n: number }) {
  return (
    <>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} className="stroke-cinza" strokeWidth={1} />
      {Array.from({ length: n }, (_, i) => (
        <text key={i} x={x(i)} y={Y1 + 16} textAnchor="middle" className="fill-carvao text-[11px]">{`Sem${i + 1}`}</text>
      ))}
    </>
  );
}

export function GraficoVendasLucro({ semanas }: { semanas: Semana[] }) {
  const y = escala(semanas.flatMap((s) => [s.vendas, s.lucro]));
  const pts = (f: (s: Semana) => number) => semanas.map((s, i) => `${x(i)},${y(f(s))}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Vendas e Lucro por semana" className="h-auto w-full">
        <Eixo n={semanas.length} />
        <polyline points={pts((s) => s.vendas)} fill="none" className="stroke-carvao" strokeWidth={2} />
        <polyline points={pts((s) => s.lucro)} fill="none" className="stroke-verde" strokeWidth={2} strokeDasharray="6 4" />
      </svg>
      <ul className="mt-2 flex justify-center gap-6 text-sm text-carvao">
        <li className="flex items-center gap-2">
          <svg width="28" height="6" aria-hidden><line x1="0" x2="28" y1="3" y2="3" className="stroke-carvao" strokeWidth={2} /></svg>
          Vendas
        </li>
        <li className="flex items-center gap-2">
          <svg width="28" height="6" aria-hidden><line x1="0" x2="28" y1="3" y2="3" className="stroke-verde" strokeWidth={2} strokeDasharray="6 4" /></svg>
          Lucro
        </li>
      </ul>
    </div>
  );
}

export function GraficoDespesas({ semanas }: { semanas: Semana[] }) {
  const max = Math.max(1, ...semanas.map((s) => s.despesas));
  const larg = 40;
  return (
    <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Despesas por semana" className="h-auto w-full">
      <Eixo n={semanas.length} />
      {semanas.map((s, i) => {
        const h = (s.despesas / max) * (Y1 - Y0);
        return <rect key={s.semana} x={x(i) - larg / 2} y={Y1 - h} width={larg} height={h} rx={4} className="fill-carvao" />;
      })}
    </svg>
  );
}
