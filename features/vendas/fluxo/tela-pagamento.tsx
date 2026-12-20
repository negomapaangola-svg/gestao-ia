"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { Icon, type IconName } from "@/design/components/fase2/Icon";
import { cn } from "@/lib/utils";
import { formatarCent, totalLinhaCent } from "../calculo";
import { CabecalhoFluxo, RodapeFixo, classeCampo } from "./comum";
import type { ClienteOpcao, Linha, Modo, ModoValor } from "./tipos";
import { qtdMil } from "./util";

export const MODOS: { modo: Modo; rotulo: string; icone: IconName }[] = [
  { modo: "dinheiro", rotulo: "Dinheiro", icone: "dinheiro" },
  { modo: "tpa", rotulo: "TPA", icone: "tpa" },
  { modo: "transferencia", rotulo: "Transferência", icone: "transferencia" },
  { modo: "fiado", rotulo: "Fiado", icone: "fiado" },
];

type Props = {
  linhas: Linha[];
  total: number;
  sel: Record<Modo, boolean>;
  val: Record<ModoValor, string>;
  fiadoCent: number;
  recebido: string;
  troco: number;
  excedeBanco: boolean;
  pago: number;
  falta: number;
  clientes: ClienteOpcao[];
  clienteId: string;
  podeContinuar: boolean;
  onModo: (m: Modo) => void;
  onVal: (m: ModoValor, texto: string) => void;
  onRecebido: (texto: string) => void;
  onCliente: (id: string) => void;
  onNovoCliente: () => void;
  onVoltar: () => void;
  onContinuar: () => void;
};

export function TelaPagamento(p: Props) {
  return (
    <>
      <CabecalhoFluxo passo={3} onVoltar={p.onVoltar} />
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 bg-bege px-4 pb-52 pt-5 text-carvao md:max-w-2xl">
        <h1 className="text-xl font-semibold">Forma de pagamento</h1>

        <ul className="flex flex-col gap-2 rounded-2xl border border-cinza bg-branco p-3 text-sm">
          {p.linhas.map((l) => (
            <li key={l.produtoId + l.armazemId} className="flex justify-between gap-3">
              <span>{l.nome}</span>
              <span className="whitespace-nowrap">{l.qtdTexto} x {formatarCent(l.precoCent)} = <strong>{formatarCent(totalLinhaCent(qtdMil(l), l.precoCent))}</strong></span>
            </li>
          ))}
        </ul>

        <section className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            {MODOS.map((m) => (
              <button
                key={m.modo}
                type="button"
                aria-pressed={p.sel[m.modo]}
                onClick={() => p.onModo(m.modo)}
                className={cn("flex h-16 items-center justify-center gap-2 rounded-2xl border bg-branco text-base font-semibold", p.sel[m.modo] ? "border-verde ring-1 ring-verde" : "border-cinza")}
              >
                <Icon name={m.icone} width={22} height={22} />
                {m.rotulo}
              </button>
            ))}
          </div>
          {MODOS.filter((m) => p.sel[m.modo]).map((m) =>
            m.modo === "fiado" ? (
              <div key="fiado" className="flex h-12 items-center justify-between" aria-live="polite">
                <span>Fiado</span>
                <span className="text-lg font-semibold">{formatarCent(p.fiadoCent)}</span>
              </div>
            ) : (
              <label key={m.modo} className="flex items-center gap-3">
                <span className="w-32 shrink-0">{m.rotulo}</span>
                <input inputMode="decimal" placeholder="0" value={p.val[m.modo]} onChange={(e) => p.onVal(m.modo as ModoValor, e.target.value)} className={classeCampo} />
              </label>
            ),
          )}
          {p.excedeBanco ? <span role="alert" className="text-sm text-vermelho">Só o dinheiro pode dar troco.</span> : null}
        </section>

        {p.sel.fiado ? (
          <section className="flex flex-col gap-3">
            <select aria-label="Cliente" value={p.clienteId} onChange={(e) => p.onCliente(e.target.value)} className={classeCampo}>
              <option value="">Escolher cliente</option>
              {p.clientes.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
            </select>
            <Button variante="secundario" type="button" onClick={p.onNovoCliente}><Plus size={20} />Novo cliente</Button>
          </section>
        ) : null}

        {p.sel.dinheiro ? (
          <section className="flex flex-col gap-3">
            <label className="flex items-center gap-3">
              <span className="w-32 shrink-0">Recebido</span>
              <input inputMode="decimal" placeholder="0" value={p.recebido} onChange={(e) => p.onRecebido(e.target.value)} className={classeCampo} />
            </label>
            <div className="flex items-center justify-between" aria-live="polite">
              <span>Troco</span>
              <span className="text-lg font-semibold">{formatarCent(p.troco)}</span>
            </div>
          </section>
        ) : null}
      </main>
      <RodapeFixo>
        <div className="grid grid-cols-3 gap-2" aria-live="polite">
          <div className="flex flex-col"><span className="text-xs">Total</span><strong className="text-base">{formatarCent(p.total)}</strong></div>
          <div className="flex flex-col"><span className="text-xs">Pago</span><strong className="text-base">{formatarCent(Math.min(p.pago, p.total))}</strong></div>
          <div className="flex flex-col"><span className="text-xs">Falta pagar</span><strong className={cn("text-base", p.falta > 0 && "text-vermelho")}>{formatarCent(p.falta)}</strong></div>
        </div>
        <Button disabled={!p.podeContinuar} onClick={p.onContinuar}>Rever venda</Button>
      </RodapeFixo>
    </>
  );
}
