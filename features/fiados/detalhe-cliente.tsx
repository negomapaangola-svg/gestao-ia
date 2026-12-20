"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { BarraProgresso } from "@/components/ui/barra-progresso";
import { BottomSheet, Toast } from "@/components/ui/estados";
import { formatarCent } from "@/features/vendas/calculo";
import { estadoPagamento } from "./calculo";
import { editarCliente, registarPagamento } from "@/app/clientes/acoes";

export type Movimento = { tipo: "compra" | "pagamento"; data: string; valorCent: number; metodo: string };
type Metodo = "dinheiro" | "tpa" | "transferencia";

const nomesMetodo: Record<string, string> = { dinheiro: "Dinheiro", tpa: "TPA", transferencia: "Transferencia", fiado: "Fiado" };
const classeCampo = "h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde";

function dia(iso: string) {
  return new Date(iso).toLocaleDateString("pt-AO", { timeZone: "Africa/Luanda", day: "2-digit", month: "2-digit" });
}

export default function DetalheCliente(props: {
  cliente: { id: string; nome: string; telefone: string | null };
  deveCent: number;
  pagoCent: number;
  faltaCent: number;
  historico: Movimento[];
  saldoErro?: boolean;
  historicoErro?: boolean;
}) {
  const { cliente, deveCent, pagoCent, faltaCent, historico, saldoErro = false, historicoErro = false } = props;
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [metodo, setMetodo] = useState<Metodo>("dinheiro");
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [verMais, setVerMais] = useState(false);
  const [aEditar, setAEditar] = useState(false);
  const [nome, setNome] = useState(cliente.nome);
  const [telefone, setTelefone] = useState(cliente.telefone ?? "");
  const [aviso, setAviso] = useState<{ texto: string; erro: boolean } | null>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const fecharEdicao = useCallback(() => setAEditar(false), []);

  const estado = estadoPagamento(texto, faltaCent);
  const visiveis = verMais ? historico : historico.slice(0, 4);

  async function pagar() {
    if (estado.erro || estado.valorCent <= 0) {
      setErro(estado.erro ?? "Escreva o valor recebido.");
      return;
    }
    setAGuardar(true);
    const r = await registarPagamento(cliente.id, estado.valorCent, metodo);
    setAGuardar(false);
    if (!r.ok) {
      const msg = r.erro ?? "Nao foi possivel registar o pagamento.";
      setErro(msg);
      setAviso({ texto: msg, erro: true });
      return;
    }
    setTexto("");
    setErro("");
    setAviso({ texto: "Pagamento registado.", erro: false });
    router.refresh();
  }

  async function guardarEdicao() {
    setAGuardar(true);
    const r = await editarCliente(cliente.id, nome, telefone);
    setAGuardar(false);
    if (!r.ok) {
      setErro(r.erro ?? "Nao foi possivel guardar.");
      return;
    }
    setErro("");
    setAEditar(false);
    setAviso({ texto: "Cliente guardado.", erro: false });
    router.refresh();
  }

  const botaoMetodo = (m: Metodo) => `h-11 flex-1 rounded-xl border border-cinza ${metodo === m ? "font-semibold" : ""}`;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-bege px-4 pb-44 pt-6 text-carvao">
      <Link href="/clientes" className="text-sm">Clientes</Link>
      <div className="flex items-center justify-between">
        <span className="flex flex-col"><span className="text-xl font-semibold">{cliente.nome}</span><span className="text-sm">{cliente.telefone ?? ""}</span></span>
        <button type="button" onClick={() => { setErro(""); setAEditar(true); }} className="h-10 rounded-xl border border-cinza px-4">Editar</button>
      </div>
      {saldoErro || historicoErro ? (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-sm">
          <p>{saldoErro ? "Não foi possível consultar o saldo deste cliente." : "Não foi possível consultar o histórico deste cliente."}</p>
          <Button variante="secundario" type="button" onClick={() => router.refresh()}>Tentar novamente</Button>
        </div>
      ) : null}
      {saldoErro ? (
        <div className="rounded-2xl border border-cinza p-4 text-sm">Saldo indisponível</div>
      ) : (
        <>
          <div className="flex justify-between rounded-2xl border border-cinza p-4 text-sm tabular-nums">
            <span>Deve {formatarCent(deveCent)}</span>
            <span>Pago {formatarCent(pagoCent)}</span>
            <span className="font-semibold">Falta {formatarCent(faltaCent)}</span>
          </div>
          <BarraProgresso pago={pagoCent / 100} total={deveCent / 100} />
        </>
      )}
      <div className="flex flex-col gap-2">
        {historico.length === 0 && !historicoErro ? <p>Sem movimentos.</p> : null}
        {historicoErro ? <p className="text-sm">Histórico indisponível.</p> : null}
        {(historicoErro ? [] : visiveis).map((h, i) => (
          <div key={i} className="flex justify-between rounded-xl border border-cinza px-4 py-3 text-sm tabular-nums">
            <span>{dia(h.data)} {h.tipo === "compra" ? "Compra" : "Pagamento"} {nomesMetodo[h.metodo] ?? h.metodo}</span>
            <span className="font-semibold">{formatarCent(h.valorCent)}</span>
          </div>
        ))}
        {!historicoErro && !verMais && historico.length > 4 ? <button type="button" onClick={() => setVerMais(true)} className="h-12 rounded-xl border border-cinza">Ver mais</button> : null}
      </div>
      {!saldoErro && faltaCent > 0 ? (
        <div className="flex flex-col gap-3">
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setErro(""); }} inputMode="decimal" placeholder="Valor recebido" aria-label="Valor recebido" className={classeCampo} />
          <div className="flex gap-2">
            <button type="button" aria-pressed={metodo === "dinheiro"} onClick={() => setMetodo("dinheiro")} className={botaoMetodo("dinheiro")}>Dinheiro</button>
            <button type="button" aria-pressed={metodo === "tpa"} onClick={() => setMetodo("tpa")} className={botaoMetodo("tpa")}>TPA</button>
            <button type="button" aria-pressed={metodo === "transferencia"} onClick={() => setMetodo("transferencia")} className={botaoMetodo("transferencia")}>Transferencia</button>
          </div>
          <p className="text-sm tabular-nums">Falta depois: <span className="font-semibold">{formatarCent(estado.faltaDepoisCent)}</span></p>
          {!aEditar && (estado.erro || erro) ? <p className="text-vermelho">{estado.erro ?? erro}</p> : null}
          <Button fixo disabled={aGuardar || !!estado.erro || estado.valorCent <= 0} onClick={pagar}>Registar pagamento</Button>
        </div>
      ) : null}

      <BottomSheet open={aEditar} title="Editar cliente" onClose={fecharEdicao}>
        <div className="mt-4 flex flex-col gap-3">
          <input value={nome} onChange={(e) => setNome(e.target.value)} className={classeCampo} placeholder="Nome" aria-label="Nome" />
          <input value={telefone} onChange={(e) => setTelefone(e.target.value)} inputMode="tel" className={classeCampo} placeholder="Telefone" aria-label="Telefone" />
          {erro ? <p role="alert" className="text-vermelho">{erro}</p> : null}
          <button type="button" disabled={aGuardar} onClick={guardarEdicao} className="h-12 w-full rounded-xl bg-verde px-4 font-semibold text-branco disabled:opacity-50">Guardar</button>
        </div>
      </BottomSheet>

      {aviso ? <Toast message={aviso.texto} error={aviso.erro} onClose={fecharAviso} /> : null}
    </main>
  );
}
