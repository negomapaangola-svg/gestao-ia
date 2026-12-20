// Amostra de linha da legenda dos graficos: o Lucro e linha cheia teal, as Vendas tracejada na cor do texto.
// Distinguem-se por traco e legenda, nunca so por cor.
export function Amostra({ tipo }: { tipo: "vendas" | "lucro" }) {
  return (
    <svg width={28} height={8} viewBox="0 0 28 8" aria-hidden className="shrink-0">
      {tipo === "lucro" ? (
        <line x1={0} x2={28} y1={4} y2={4} className="stroke-verde" strokeWidth={2} />
      ) : (
        <line x1={0} x2={28} y1={4} y2={4} className="stroke-carvao" strokeWidth={2} strokeDasharray="6 4" />
      )}
    </svg>
  );
}
