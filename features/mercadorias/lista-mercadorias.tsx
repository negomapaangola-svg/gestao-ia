"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { EmptyState } from "@/components/ui/estados";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { diasParaValidade, formatarQuantidade } from "./util";
import type { Armazem } from "./tipos";
import type { ProdutoEstado } from "./estado";

type Props = {
  produtos: ProdutoEstado[];
  armazens: Armazem[];
  podeEntrada: boolean;
  erroLista?: boolean;
  erroArmazens?: boolean;
};

export function ListaMercadorias({ produtos, armazens, podeEntrada, erroLista = false, erroArmazens = false }: Props) {
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const [armazemId, setArmazemId] = useState<string | null>(null);

  const linhas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return produtos
      .filter((p) => p.nome.toLowerCase().includes(termo))
      .map((p) => {
        const qtd = armazemId ? (p.stock[armazemId] ?? 0) : Object.values(p.stock).reduce((a, b) => a + b, 0);
        const dias = p.diasValidade !== undefined ? p.diasValidade : diasParaValidade(p.validade);
        return { p, qtd, dias };
      });
  }, [produtos, busca, armazemId]);

  const botaoEntrada = podeEntrada ? (
    <Button fixo onClick={() => router.push("/mercadorias/entrada")}>
      <Plus className="h-5 w-5" aria-hidden />
      Entrada
    </Button>
  ) : null;

  if (erroLista) {
    return (
      <section className="flex flex-col gap-4">
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-carvao">
          <p className="text-sm">Não foi possível consultar as mercadorias.</p>
          <Button variante="secundario" type="button" onClick={() => router.refresh()}>
            Tentar novamente
          </Button>
        </div>
        {botaoEntrada}
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-carvao" aria-hidden />
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Pesquisar mercadoria"
          aria-label="Pesquisar mercadoria"
          className="h-12 w-full rounded-xl border border-cinza bg-bege pl-12 pr-4 text-base text-carvao outline-none focus:border-verde"
        />
      </div>

      {erroArmazens ? (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-carvao">
          <p className="text-sm">Não foi possível consultar os armazéns.</p>
          <Button variante="secundario" type="button" onClick={() => router.refresh()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <div className="flex gap-2" role="group" aria-label="Armazém">
          {[{ id: null as string | null, nome: "Todos" }, ...armazens].map((a) => (
            <button
              key={a.id ?? "todos"}
              type="button"
              aria-pressed={armazemId === a.id}
              onClick={() => setArmazemId(a.id)}
              className={cn(
                "h-10 rounded-full border border-cinza px-4 text-sm text-carvao",
                armazemId === a.id && "bg-cinza font-semibold",
              )}
            >
              {a.nome}
            </button>
          ))}
        </div>
      )}

      {linhas.length === 0 ? (
        <EmptyState icon="mercadorias" title="Sem mercadoria" text="Nada para mostrar neste armazém ou pesquisa." />
      ) : (
        <ul>
          {linhas.map(({ p, qtd, dias }) => {
            const semStock = qtd <= 0;
            // Alerta so em validade vencida ou a 7 dias ou menos; a validade proxima (limiar da loja) e neutra.
            const alertaValidade = dias !== null && dias <= 7;
            const mostrarValidade = dias !== null && (alertaValidade || (p.validadeProxima ?? dias <= 30));
            return (
              <li key={p.id} className="flex items-center justify-between gap-3 border-b border-cinza py-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-carvao">{p.nome}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {semStock ? <Badge alerta>{p.falta === true ? "Falta" : "Sem stock"}</Badge> : null}
                    {mostrarValidade && dias !== null ? (
                      <Badge alerta={alertaValidade}>{dias < 0 ? "Vencido" : `Validade em ${dias} dias`}</Badge>
                    ) : null}
                    {p.parado === true ? <Badge>{p.diasParado != null ? `Parado há ${p.diasParado} dias` : "Parado"}</Badge> : null}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-base text-carvao">{formatarQuantidade(qtd, p.unidade)}</p>
                  <p className="text-sm text-carvao">{formatarKz(p.preco_venda)}</p>
                  {p.margemPct != null ? <p className="text-sm text-carvao">{`Margem ${String(p.margemPct).replace(".", ",")}%`}</p> : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {botaoEntrada}
    </section>
  );
}
