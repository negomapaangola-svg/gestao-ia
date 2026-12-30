import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { ErroConsulta } from "./erro-consulta";

type Linha = { produto_id: string; nome: string; unidade: string; stock_total: number | string };

const LIMITE_PADRAO = 5;

// So Dono (a pagina ja exige o papel). Reutiliza lista_compras (0804); nao mostra custo.
export async function Reposicao({ lojaId }: { lojaId: string }) {
  const supabase = await createClient();
  const def = await supabase.from("definicoes_loja").select("stock_minimo").eq("loja_id", lojaId).maybeSingle();
  const bruto = def.error ? null : (def.data as { stock_minimo: number | string | null } | null)?.stock_minimo;
  const limite = bruto === null || bruto === undefined ? LIMITE_PADRAO : Number(bruto);
  const { data, error } = await supabase.rpc("lista_compras", { p_loja: lojaId, p_limite: limite });

  return (
    <Card>
      <h2 className="mb-2 text-sm font-semibold text-carvao">Lista de reposição</h2>
      {error ? (
        <ErroConsulta />
      ) : (
        <Conteudo linhas={(data ?? []) as Linha[]} />
      )}
    </Card>
  );
}

function Conteudo({ linhas }: { linhas: Linha[] }) {
  if (linhas.length === 0) return <p className="text-sm text-carvao">Sem produtos para repor.</p>;
  return (
    <>
      <ul className="space-y-2 text-sm text-carvao">
        {linhas.slice(0, 3).map((l) => {
          const stock = Number(l.stock_total);
          return (
            <li key={l.produto_id} className="flex justify-between gap-3">
              <span>{l.nome}</span>
              <span className="tabular-nums">{stock <= 0 ? "Falta" : `${stock} ${l.unidade}`}</span>
            </li>
          );
        })}
      </ul>
      <Link href="/mercadorias/compras" className="mt-2 flex min-h-12 items-center justify-between gap-3 border-t border-cinza py-2 text-sm font-semibold text-carvao">
        <span>Ver lista de compras ({linhas.length})</span>
        <ChevronRight size={18} strokeWidth={1.8} aria-hidden />
      </Link>
    </>
  );
}
