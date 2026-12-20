"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import { Icon } from "@/design/components/fase2/Icon";
import { cn } from "@/lib/utils";
import { formatarQtd } from "../calculo";
import { CabecalhoFluxo, RodapeFixo, classeCampo } from "./comum";
import type { ProdutoLinha } from "./tipos";
import { chave } from "./util";

type Props = {
  produtos: ProdutoLinha[];
  busca: string;
  selecionados: Set<string>;
  nEspera: number;
  erro: string;
  onBusca: (t: string) => void;
  onAlternar: (p: ProdutoLinha) => void;
  onEspera: () => void;
  onVoltar: () => void;
  onContinuar: () => void;
};

export function TelaProdutos({ produtos, busca, selecionados, nEspera, erro, onBusca, onAlternar, onEspera, onVoltar, onContinuar }: Props) {
  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return produtos.filter((p) => t === "" || p.nome.toLowerCase().includes(t));
  }, [produtos, busca]);
  const n = selecionados.size;

  return (
    <>
      <CabecalhoFluxo passo={1} onVoltar={onVoltar} />
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-bege px-4 pb-32 pt-5 text-carvao md:max-w-2xl">
        <h1 className="text-xl font-semibold">Escolher produto</h1>
        <div className="relative">
          <Icon name="procurar" width={20} height={20} className="absolute left-4 top-3.5" />
          <input value={busca} onChange={(e) => onBusca(e.target.value)} placeholder="Pesquisar produto" aria-label="Pesquisar produto" className={`${classeCampo} pl-12`} />
        </div>
        {nEspera > 0 ? (
          <button type="button" onClick={onEspera} className="h-12 self-start text-sm underline">Em espera ({nEspera})</button>
        ) : null}
        {erro ? <p role="alert" className="text-sm text-vermelho">{erro}</p> : null}
        {produtos.length === 0 ? (
          <p>Sem produtos registados.</p>
        ) : filtrados.length === 0 ? (
          <p>Nenhum produto encontrado.</p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {filtrados.map((p) => {
              const sem = p.stockMil <= 0;
              const sel = selecionados.has(chave(p));
              return (
                <button
                  key={chave(p)}
                  type="button"
                  disabled={sem}
                  aria-pressed={sel}
                  onClick={() => onAlternar(p)}
                  className={cn("relative flex min-h-24 flex-col justify-between gap-2 rounded-2xl border bg-branco p-3 text-left", sel ? "border-verde ring-1 ring-verde" : "border-cinza", sem && "opacity-50")}
                >
                  {sel ? (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-verde text-bege">
                      <Check size={16} aria-label="Selecionado" />
                    </span>
                  ) : null}
                  <span className="line-clamp-2 pr-6 text-sm font-semibold">{p.nome}</span>
                  <span className={cn("text-xs", sem && "text-vermelho")}>{sem ? "Sem stock" : `${formatarQtd(p.stockMil, p.unidade)} ${p.unidade}`}</span>
                </button>
              );
            })}
          </div>
        )}
      </main>
      <RodapeFixo>
        <Button disabled={n === 0} onClick={onContinuar}>Continuar ({n})</Button>
      </RodapeFixo>
    </>
  );
}
