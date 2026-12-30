"use client";

import { Button } from "@/components/ui";
import { BotaoAcao } from "@/components/ui/botao-acao";
import { formatarCent, totalLinhaCent } from "../calculo";
import { CabecalhoFluxo, RodapeFixo } from "./comum";
import type { Linha } from "./tipos";
import { qtdMil } from "./util";

type Props = {
  linhas: Linha[];
  total: number;
  formas: { rotulo: string; valor: number }[];
  troco: number;
  clienteNome: string;
  erro: string;
  aEnviar: boolean;
  onVoltar: () => void;
  onConfirmar: () => void;
  onEditar: () => void;
  onEspera: () => void;
};

export function TelaConfirmacao({ linhas, total, formas, troco, clienteNome, erro, aEnviar, onVoltar, onConfirmar, onEditar, onEspera }: Props) {
  return (
    <>
      <CabecalhoFluxo passo={4} onVoltar={onVoltar} />
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-bege px-4 pb-64 pt-5 text-carvao md:max-w-2xl">
        <h1 className="text-xl font-semibold">Confirmar venda</h1>
        <ul className="flex flex-col gap-3 rounded-2xl border border-cinza bg-branco p-4">
          {linhas.map((l) => (
            <li key={l.produtoId + l.armazemId} className="flex justify-between gap-3">
              <span className="flex flex-col"><span className="font-semibold">{l.nome}</span><span className="text-sm">{l.qtdTexto} {l.unidade} x {formatarCent(l.precoCent)}</span></span>
              <span className="font-semibold">{formatarCent(totalLinhaCent(qtdMil(l), l.precoCent))}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2 rounded-2xl border border-cinza bg-branco p-4">
          <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatarCent(total)}</span></div>
          {formas.map((f) => (
            <div key={f.rotulo} className="flex justify-between"><span>{f.rotulo}</span><strong>{formatarCent(f.valor)}</strong></div>
          ))}
          {troco > 0 ? <div className="flex justify-between"><span>Troco</span><strong>{formatarCent(troco)}</strong></div> : null}
          {clienteNome ? <div className="flex justify-between"><span>Cliente</span><strong>{clienteNome}</strong></div> : null}
        </div>
        {erro ? <p role="alert" className="text-sm text-vermelho">{erro}</p> : null}
      </main>
      <RodapeFixo>
        <BotaoAcao pendente={aEnviar} rotuloPendente="A confirmar" onClick={onConfirmar}>Confirmar venda</BotaoAcao>
        <Button variante="secundario" disabled={aEnviar} onClick={onEditar}>Editar</Button>
        <button type="button" disabled={aEnviar} onClick={onEspera} className="h-12 text-center text-sm underline disabled:opacity-50">Pôr em espera</button>
      </RodapeFixo>
    </>
  );
}
