"use client";

import { useState } from "react";
import { Minus, Plus, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui";
import { formatarCent, formatarQtd, parseMilesimas, totalLinhaCent } from "../calculo";
import { CabecalhoFluxo, RodapeFixo } from "./comum";
import { useCustos } from "./custos";
import type { Linha } from "./tipos";
import { chave, qtdMil } from "./util";

type Props = {
  linhas: Linha[];
  total: number;
  valido: boolean;
  erro: string;
  onQtd: (i: number, texto: string) => void;
  onVoltar: () => void;
  onContinuar: () => void;
};

const botao = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cinza bg-branco";

export function TelaQuantidade({ linhas, total, valido, erro, onQtd, onVoltar, onContinuar }: Props) {
  const [editando, setEditando] = useState("");
  const [avisos, setAvisos] = useState<Record<string, string>>({});
  const custos = useCustos();

  function definir(l: Linha, i: number, texto: string) {
    const k = chave(l);
    const mil = parseMilesimas(texto, l.unidade);
    if (mil !== null && mil > l.stockMil) {
      onQtd(i, formatarQtd(l.stockMil, l.unidade));
      setAvisos((a) => ({ ...a, [k]: `Só há ${formatarQtd(l.stockMil, l.unidade)} ${l.unidade} disponível` }));
      return;
    }
    onQtd(i, texto);
    setAvisos((a) => ({ ...a, [k]: "" }));
  }
  function passo(l: Linha, i: number, sinal: 1 | -1) {
    const delta = l.unidade === "pcs" ? 1000 : 500;
    definir(l, i, formatarQtd(Math.max(0, qtdMil(l) + sinal * delta), l.unidade));
  }
  function digitar(l: Linha, i: number, v: string) {
    const ok = l.unidade === "pcs" ? /^\d*$/.test(v) : /^\d*[.,]?\d{0,3}$/.test(v);
    if (ok) definir(l, i, v);
  }

  return (
    <>
      <CabecalhoFluxo passo={2} onVoltar={onVoltar} />
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-bege px-4 pb-40 pt-5 text-carvao md:max-w-2xl">
        <h1 className="text-xl font-semibold">Selecionar quantidade</h1>
        {erro ? <p role="alert" className="text-sm text-vermelho">{erro}</p> : null}
        <ul className="flex flex-col gap-3">
          {linhas.map((l, i) => {
            const k = chave(l);
            const q = qtdMil(l);
            const msg = avisos[k] || (q === 0 ? (l.unidade === "pcs" ? "Indique um número inteiro" : "Indique a quantidade") : "");
            const custo = custos[l.produtoId];
            const margem = custo !== undefined && l.precoCent > 0 ? Math.round(((l.precoCent - custo) / l.precoCent) * 100) : null;
            const abaixo = custo !== undefined && l.precoCent < custo;
            return (
              <li key={k} className="flex flex-col gap-3 rounded-2xl border border-cinza bg-branco p-4">
                <div className="flex flex-col">
                  <span className="font-semibold">{l.nome}</span>
                  <span className="text-sm">Disponível: {formatarQtd(l.stockMil, l.unidade)} {l.unidade}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Menos" onClick={() => passo(l, i, -1)} className={botao}><Minus size={20} /></button>
                  {editando === k ? (
                    <input
                      autoFocus
                      aria-label={`Quantidade de ${l.nome}`}
                      inputMode={l.unidade === "pcs" ? "numeric" : "decimal"}
                      value={l.qtdTexto}
                      onChange={(e) => digitar(l, i, e.target.value)}
                      onBlur={() => setEditando("")}
                      className="h-12 w-24 rounded-xl border border-verde bg-branco text-center text-2xl font-semibold text-carvao outline-none"
                    />
                  ) : (
                    <button type="button" aria-label={`Editar quantidade de ${l.nome}`} onClick={() => setEditando(k)} className="h-12 min-w-20 px-1 text-center text-2xl font-semibold">
                      {l.qtdTexto || "0"}
                      <span className="ml-1 text-sm font-normal">{l.unidade}</span>
                    </button>
                  )}
                  <button type="button" aria-label="Mais" onClick={() => passo(l, i, 1)} className={botao}><Plus size={20} /></button>
                  <span className="ml-auto text-lg font-semibold">{formatarCent(totalLinhaCent(q, l.precoCent))}</span>
                </div>
                {margem !== null ? (
                  <span className="flex items-center gap-1 text-sm text-carvao">
                    {abaixo ? <TriangleAlert size={16} aria-hidden /> : null}
                    {abaixo ? "Preço abaixo do custo · " : ""}Margem {margem}%
                  </span>
                ) : null}
                {msg ? <span role="alert" className="text-sm text-vermelho">{msg}</span> : null}
              </li>
            );
          })}
        </ul>
      </main>
      <RodapeFixo>
        <div className="flex items-center justify-between">
          <span>Total</span>
          <span className="text-2xl font-semibold text-carvao">{formatarCent(total)}</span>
        </div>
        <Button disabled={!valido} onClick={onContinuar}>Continuar para pagamento</Button>
      </RodapeFixo>
    </>
  );
}
