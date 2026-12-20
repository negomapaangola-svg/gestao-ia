import { formatarKz } from "@/lib/format";
import type { TopProduto } from "./dados";

// Barra colada ao produto; largura relativa ao maior lucro. Dinheiro sempre na cor do texto.
// A barra usa a cor do Lucro (cor do texto), igual ao grafico Vendas vs Lucro.
export function TopProdutos({ top }: { top: TopProduto[] }) {
  if (top.length === 0) return <p className="text-sm text-carvao">Sem vendas com custo este mês.</p>;
  const max = Math.max(...top.map((p) => p.lucro), 0);
  return (
    <ol className="space-y-3">
      {top.map((p) => {
        const pct = max > 0 && p.lucro > 0 ? Math.round((p.lucro / max) * 100) : 0;
        return (
          <li key={p.produtoId}>
            <div className="flex items-center justify-between gap-3 text-sm text-carvao">
              <span>{p.nome}</span>
              <span className="font-semibold tabular-nums">{formatarKz(p.lucro)}</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-cinza" role="presentation">
              <div className="h-full rounded-full bg-carvao" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
