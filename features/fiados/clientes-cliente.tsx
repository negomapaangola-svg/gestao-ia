"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { formatarCent } from "@/features/vendas/calculo";

export type ClienteLinha = { id: string; nome: string; telefone: string | null; faltaCent: number };
export type FiadoLinha = { id: string; nome: string; telefone: string | null; deveCent: number; pagoCent: number; faltaCent: number; dias: number; ultimo?: string | null };

const classeCampo = "h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde";

function rotuloUltimo(v: string | null | undefined): string {
  if (v === undefined) return "—";
  if (v === null) return "Sem pagamentos";
  return new Date(v).toLocaleDateString("pt-AO", { day: "numeric", month: "short", timeZone: "Africa/Luanda" });
}

type Props = {
  lojaId: string;
  clientes: ClienteLinha[];
  fiado: FiadoLinha[];
  totalCent: number;
  clientesErro: boolean;
  fiadoErro: boolean;
  totalErro: boolean;
};

export default function ClientesCliente({ lojaId, clientes, fiado, totalCent, clientesErro, fiadoErro, totalErro }: Props) {
  const router = useRouter();
  const [aba, setAba] = useState<"todos" | "fiado">("fiado");
  const [aAdicionar, setAAdicionar] = useState(false);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);
  const [verMais, setVerMais] = useState(false);

  const listaErro = aba === "fiado" ? fiadoErro : clientesErro;
  const mensagemErro = aba === "fiado"
    ? (fiadoErro ? "Não foi possível consultar as dívidas." : null)
    : clientesErro
      ? "Não foi possível consultar os clientes."
      : fiadoErro
        ? "Não foi possível consultar as dívidas."
        : null;
  const lista = aba === "fiado" ? fiado : clientes;
  const visiveis = listaErro ? [] : verMais ? lista : lista.slice(0, 7);
  // A lista de fiado vem ordenada por maior atraso: o primeiro é o cliente mais urgente.
  const registarPagamento = aba === "fiado" && !fiadoErro && fiado.length > 0;

  async function guardar() {
    if (!nome.trim()) {
      setErro("Escreva o nome do cliente.");
      return;
    }
    setAGuardar(true);
    const supabase = createClient();
    const { error } = await supabase.from("clientes").insert({ loja_id: lojaId, nome: nome.trim(), telefone: telefone.trim() || null });
    setAGuardar(false);
    if (error) {
      setErro("Nao foi possivel guardar o cliente.");
      return;
    }
    setNome("");
    setTelefone("");
    setErro("");
    setAAdicionar(false);
    router.refresh();
  }

  const abaClasse = (ativa: boolean) => `h-11 flex-1 rounded-xl border border-cinza text-base ${ativa ? "font-semibold text-carvao" : "text-carvao"}`;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-bege px-4 pb-44 pt-6 text-carvao">
      <h1 className="text-xl font-semibold">Clientes</h1>
      {aAdicionar ? (
        <div className="flex flex-col gap-3">
          <input placeholder="Nome" value={nome} onChange={(e) => setNome(e.target.value)} className={classeCampo} />
          <input placeholder="Telefone" inputMode="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} className={classeCampo} />
          {erro ? <p className="text-vermelho">{erro}</p> : null}
          <Button fixo disabled={aGuardar} onClick={guardar}>Guardar cliente</Button>
        </div>
      ) : (
        <>
          {registarPagamento ? (
            <Button variante="secundario" type="button" onClick={() => setAAdicionar(true)}><Plus size={20} />Adicionar cliente</Button>
          ) : null}
          <div className="flex gap-2">
            <button type="button" onClick={() => { setAba("fiado"); setVerMais(false); }} className={abaClasse(aba === "fiado")}>Fiado</button>
            <button type="button" onClick={() => { setAba("todos"); setVerMais(false); }} className={abaClasse(aba === "todos")}>Todos</button>
          </div>
          {aba === "fiado" ? (
            <div className="flex flex-col gap-1 rounded-2xl border border-cinza p-4">
              <span className="text-sm">Total a receber</span>
              <span className="text-3xl font-semibold tabular-nums">{totalErro ? "—" : formatarCent(totalCent)}</span>
              {totalErro ? <span role="alert" className="text-sm text-vermelho">Não foi possível consultar o total a receber.</span> : null}
            </div>
          ) : null}
          {mensagemErro ? (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4">
              <p className="text-sm">{mensagemErro}</p>
              <Button variante="secundario" type="button" onClick={() => router.refresh()}>Tentar novamente</Button>
            </div>
          ) : null}
          {!listaErro && lista.length === 0 ? <p>{aba === "fiado" ? "Ninguem lhe deve." : "Ainda sem clientes."}</p> : null}
          <div className="flex flex-col gap-2">
            {aba === "fiado"
              ? (visiveis as FiadoLinha[]).map((c) => (
                  <Link key={c.id} href={`/clientes/${c.id}`} className="flex flex-col gap-2 rounded-2xl border border-cinza p-4">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-semibold">{c.nome}</span>
                      {c.dias > 0 ? <span className="text-sm text-vermelho">{c.dias} dias</span> : null}
                    </span>
                    <span className="flex justify-between text-sm tabular-nums">
                      <span>Deve {formatarCent(c.deveCent)}</span>
                      <span>Pago {formatarCent(c.pagoCent)}</span>
                      <span className="font-semibold">Falta {formatarCent(c.faltaCent)}</span>
                    </span>
                    <span className="text-sm">Último pagamento: {rotuloUltimo(c.ultimo)}</span>
                  </Link>
                ))
              : (visiveis as ClienteLinha[]).map((c) => (
                  <Link key={c.id} href={`/clientes/${c.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-cinza p-4">
                    <span className="flex flex-col"><span className="font-semibold">{c.nome}</span><span className="text-sm">{c.telefone ?? ""}</span></span>
                    <span className="font-semibold tabular-nums">{fiadoErro ? "—" : c.faltaCent > 0 ? formatarCent(c.faltaCent) : "Sem divida"}</span>
                  </Link>
                ))}
            {!listaErro && !verMais && lista.length > 7 ? (
              <button type="button" onClick={() => setVerMais(true)} className="h-12 rounded-xl border border-cinza">Ver mais</button>
            ) : null}
          </div>
          {registarPagamento ? (
            <Button fixo onClick={() => router.push(`/clientes/${fiado[0].id}`)}>Registar pagamento</Button>
          ) : (
            <Button fixo onClick={() => setAAdicionar(true)}><Plus size={22} />Adicionar cliente</Button>
          )}
        </>
      )}
    </main>
  );
}
