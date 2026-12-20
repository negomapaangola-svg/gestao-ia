"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { Toast } from "@/components/ui/estados";
import { createClient } from "@/lib/supabase/client";
import { formatarCent, paraCentimos, parseCentimos, resumoPagamento } from "./calculo";
import type { ConfirmarVendaResultado } from "./tipos";
import { EsconderNavegacao, Folha } from "./fluxo/comum";
import { FolhaNovoCliente } from "./fluxo/folha-cliente";
import { TelaConfirmacao } from "./fluxo/tela-confirmacao";
import { TelaPagamento } from "./fluxo/tela-pagamento";
import { TelaProdutos } from "./fluxo/tela-produtos";
import { TelaQuantidade } from "./fluxo/tela-quantidade";
import type { ClienteOpcao, Linha, Modo, ModoValor, Passo, ProdutoLinha } from "./fluxo/tipos";
import { ORDEM, centTexto, chave, itensDe, linhasDe, qtdMil, totalDe, type ItemEspera } from "./fluxo/util";

export type { ClienteOpcao, ProdutoLinha } from "./fluxo/tipos";

type Espera = { id: string; criadoEm: string; revisao: number; linhas: Linha[] };
type EsperaAntiga = { id: string; criadoEm: string; linhas: Linha[] };
type LinhaServidor = { id: string; itens: ItemEspera[]; revisao: number; atualizado_em: string };
type EsperaEstado = "a_carregar" | "ok" | "erro";

const chaveAntiga = (lojaId: string) => `gestao-ia:vendas-espera:${lojaId}`;
const MSG_ESPERA = "Não foi possível carregar as vendas em espera.";
const MSG_ESPERA_GUARDADA = "A venda foi guardada, mas não aparece na lista de espera. Recarrega a lista antes de criar outra.";
const SEL0: Record<Modo, boolean> = { dinheiro: false, tpa: false, transferencia: false, fiado: false };
const VAL0: Record<ModoValor, string> = { dinheiro: "", tpa: "", transferencia: "" };
const VALORES: ModoValor[] = ["dinheiro", "tpa", "transferencia"];

export default function VendasCliente({ lojaId, produtos, clientes: clientesIniciais }: { lojaId: string; produtos: ProdutoLinha[]; clientes: ClienteOpcao[] }) {
  const router = useRouter();
  const [passo, setPasso] = useState<Passo>("produtos");
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [busca, setBusca] = useState("");
  const [folha, setFolha] = useState<"" | "espera" | "saida" | "cliente">("");
  const [espera, setEspera] = useState<Espera[]>([]);
  const [esperaEstado, setEsperaEstado] = useState<EsperaEstado>("a_carregar");
  const [esperaAtual, setEsperaAtual] = useState<{ id: string; revisao: number } | null>(null);
  const [sel, setSel] = useState<Record<Modo, boolean>>(SEL0);
  const [val, setVal] = useState<Record<ModoValor, string>>(VAL0);
  const [recebido, setRecebido] = useState("");
  const [clientes, setClientes] = useState<ClienteOpcao[]>(clientesIniciais);
  const [clienteId, setClienteId] = useState("");
  const [erro, setErro] = useState("");
  const [erroCliente, setErroCliente] = useState("");
  const [aviso, setAviso] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const [resultado, setResultado] = useState<ConfirmarVendaResultado | null>(null);
  const enviando = useRef(false);
  const fecharAviso = useCallback(() => setAviso(""), []);

  const carregarEspera = useCallback(async (): Promise<Espera[] | null> => {
    setEsperaEstado("a_carregar");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("vendas_em_espera")
      .select("id, itens, revisao, atualizado_em")
      .eq("loja_id", lojaId)
      .is("resultado", null)
      .order("atualizado_em", { ascending: false });
    if (error) {
      setEsperaEstado("erro");
      setErro(MSG_ESPERA);
      return null;
    }
    const lista = (data ?? []) as unknown as LinhaServidor[];
    const nova = lista.map((r) => ({ id: r.id, criadoEm: r.atualizado_em, revisao: r.revisao, linhas: linhasDe(r.itens, produtos) }));
    setEspera(nova);
    setEsperaEstado("ok");
    setErro((e) => (e === MSG_ESPERA || e === MSG_ESPERA_GUARDADA ? "" : e));
    return nova;
  }, [lojaId, produtos]);

  useEffect(() => {
    async function iniciar() {
      // Migra as vendas em espera antigas do localStorage para o servidor (idempotente por id).
      try {
        const bruto = localStorage.getItem(chaveAntiga(lojaId));
        if (bruto) {
          const antigas = JSON.parse(bruto) as EsperaAntiga[];
          const supabase = createClient();
          let tudoOk = true;
          for (const a of antigas) {
            if (!a.id || !Array.isArray(a.linhas) || a.linhas.length === 0) continue;
            const { error } = await supabase.rpc("guardar_venda_em_espera", { p_loja: lojaId, p_id: a.id, p_revisao: 0, p_itens: itensDe(a.linhas) });
            if (error) tudoOk = false;
          }
          if (tudoOk) localStorage.removeItem(chaveAntiga(lojaId));
        }
      } catch {
        // JSON inválido no localStorage: mantém-se sem apagar para não perder dados.
      }
      await carregarEspera();
    }
    void iniciar();
  }, [lojaId, carregarEspera]);

  // Stock e preço vêm sempre dos dados atuais do servidor; a quantidade vem do carrinho.
  const L = useMemo(
    () =>
      linhas.map((l) => {
        const p = produtos.find((x) => x.produtoId === l.produtoId && x.armazemId === l.armazemId);
        return p ? { ...p, qtdTexto: l.qtdTexto } : l;
      }),
    [linhas, produtos],
  );
  const total = useMemo(() => totalDe(L), [L]);
  const linhasValidas = L.length > 0 && L.every((l) => qtdMil(l) > 0 && qtdMil(l) <= l.stockMil);
  const selecionados = useMemo(() => new Set(linhas.map(chave)), [linhas]);

  const nominal = {
    dinheiro: sel.dinheiro ? parseCentimos(val.dinheiro) : 0,
    tpa: sel.tpa ? parseCentimos(val.tpa) : 0,
    transferencia: sel.transferencia ? parseCentimos(val.transferencia) : 0,
  };
  const fiadoCent = sel.fiado ? Math.max(0, total - nominal.dinheiro - nominal.tpa - nominal.transferencia) : 0;
  const recebidoCent = sel.dinheiro ? parseCentimos(recebido) : 0;
  const efetivo = { ...nominal, fiado: fiadoCent, dinheiro: Math.max(nominal.dinheiro, recebidoCent) };
  const resumo = resumoPagamento(total, efetivo);
  const resumoNominal = resumoPagamento(total, { ...nominal, fiado: fiadoCent });
  const podeRever = resumo.valido && (fiadoCent === 0 || clienteId !== "");
  const clienteNome = fiadoCent > 0 ? (clientes.find((c) => c.id === clienteId)?.nome ?? "") : "";
  const formas = [
    { rotulo: "Dinheiro", valor: efetivo.dinheiro - resumo.troco },
    { rotulo: "TPA", valor: efetivo.tpa },
    { rotulo: "Transferência", valor: efetivo.transferencia },
    { rotulo: "Fiado", valor: efetivo.fiado },
  ].filter((f) => f.valor > 0);

  function resetPag() {
    setSel(SEL0);
    setVal(VAL0);
    setRecebido("");
    setClienteId("");
  }
  function alternarProduto(p: ProdutoLinha) {
    setLinhas((atual) => (atual.some((l) => chave(l) === chave(p)) ? atual.filter((l) => chave(l) !== chave(p)) : [...atual, { ...p, qtdTexto: "1" }]));
    resetPag();
  }
  function mudarQtd(i: number, texto: string) {
    setLinhas((atual) => atual.map((l, k) => (k === i ? { ...l, qtdTexto: texto } : l)));
    resetPag();
  }
  function alternarModo(m: Modo) {
    const ativo = !sel[m];
    const novo = { ...sel, [m]: ativo };
    setSel(novo);
    const ativos = ORDEM.filter((x) => novo[x]);
    if (!ativo) {
      if (m !== "fiado") setVal((v) => ({ ...v, [m]: "" }));
      if (m === "dinheiro") setRecebido("");
      if (m === "fiado") setClienteId("");
      if (ativos.length === 1 && ativos[0] !== "fiado") {
        const unico = ativos[0] as ModoValor;
        setVal((v) => ({ ...v, [unico]: centTexto(total) }));
      }
      return;
    }
    if (m === "fiado") return;
    const outros = VALORES.filter((x) => x !== m && novo[x]).reduce((s, x) => s + parseCentimos(val[x]), 0);
    const texto = ativos.length === 1 ? centTexto(total) : novo.fiado ? "" : centTexto(Math.max(0, total - outros));
    setVal((v) => ({ ...v, [m]: texto }));
  }

  // Guarda o carrinho atual no servidor: atualiza o rascunho retomado ou cria um novo. Devolve o id guardado.
  async function guardarCarrinho(): Promise<string | null> {
    const supabase = createClient();
    const id = esperaAtual ? esperaAtual.id : crypto.randomUUID();
    const { error } = await supabase.rpc("guardar_venda_em_espera", {
      p_loja: lojaId,
      p_id: id,
      p_revisao: esperaAtual ? esperaAtual.revisao : 0,
      p_itens: itensDe(L),
    });
    if (error) {
      setErro(error.message);
      return null;
    }
    return id;
  }

  async function porEmEspera(sair: boolean) {
    if (linhas.length === 0) return;
    setErro("");
    const idGuardado = await guardarCarrinho();
    if (!idGuardado) {
      setFolha("");
      return;
    }
    if (sair) {
      router.push("/");
      return;
    }
    setLinhas([]);
    setEsperaAtual(null);
    resetPag();
    setPasso("produtos");
    const lista = await carregarEspera();
    if (lista && lista.some((e) => e.id === idGuardado)) {
      setAviso("Venda posta em espera.");
      return;
    }
    if (lista) setErro(MSG_ESPERA_GUARDADA);
  }

  async function retomar(id: string) {
    const alvo = espera.find((e) => e.id === id);
    if (!alvo) return;
    setErro("");
    if (linhas.length > 0 && !(await guardarCarrinho())) return;
    if (alvo.linhas.length === 0) {
      setErro("Os produtos desta venda já não estão disponíveis.");
      await carregarEspera();
      return;
    }
    setLinhas(alvo.linhas);
    setEsperaAtual({ id: alvo.id, revisao: alvo.revisao });
    resetPag();
    setPasso("produtos");
    setFolha("");
    await carregarEspera();
  }

  async function apagarEspera(id: string) {
    setErro("");
    const supabase = createClient();
    const { error } = await supabase.rpc("apagar_venda_em_espera", { p_loja: lojaId, p_id: id });
    if (error) {
      setErro(error.message);
      return;
    }
    if (esperaAtual?.id === id) setEsperaAtual(null);
    const lista = await carregarEspera();
    if (lista && !lista.some((e) => e.id === id)) setAviso("Venda em espera apagada.");
  }

  async function criarCliente(nomeBruto: string, telefone: string): Promise<boolean> {
    const nome = nomeBruto.trim();
    if (!nome) {
      setErroCliente("Escreva o nome do cliente.");
      return false;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clientes")
      .insert({ loja_id: lojaId, nome, telefone: telefone.trim() || null })
      .select("id, nome")
      .single();
    if (error || !data) {
      setErroCliente("Não foi possível criar o cliente.");
      return false;
    }
    const c = data as ClienteOpcao;
    setClientes((l) => [...l, c].sort((a, b) => a.nome.localeCompare(b.nome)));
    setClienteId(c.id);
    setErroCliente("");
    setAviso("Cliente criado.");
    return true;
  }

  async function confirmar() {
    if (enviando.current) return;
    setErro("");
    if (efetivo.fiado > 0 && !clienteId) {
      setErro("Escolha o cliente para o fiado.");
      return;
    }
    enviando.current = true;
    setAEnviar(true);
    try {
      const supabase = createClient();
      const pagamentos = [
        { metodo: "dinheiro", valor: efetivo.dinheiro / 100 },
        { metodo: "tpa", valor: efetivo.tpa / 100 },
        { metodo: "transferencia", valor: efetivo.transferencia / 100 },
        { metodo: "fiado", valor: efetivo.fiado / 100 },
      ].filter((p) => p.valor > 0);
      const cliente = efetivo.fiado > 0 ? clienteId : undefined;

      let resposta: { data: unknown; error: { message: string } | null };
      if (esperaAtual) {
        const guardado = await supabase.rpc("guardar_venda_em_espera", {
          p_loja: lojaId,
          p_id: esperaAtual.id,
          p_revisao: esperaAtual.revisao,
          p_itens: itensDe(L),
        });
        if (guardado.error || typeof guardado.data !== "number") {
          setErro(guardado.error?.message ?? "Não foi possível atualizar a venda em espera.");
          return;
        }
        resposta = await supabase.rpc("confirmar_venda_em_espera", {
          p_loja: lojaId,
          p_id: esperaAtual.id,
          p_revisao: guardado.data,
          p_pagamentos: pagamentos,
          p_cliente: cliente,
        });
      } else {
        resposta = await supabase.rpc("confirmar_venda", {
          p_loja: lojaId,
          p_itens: itensDe(L),
          p_pagamentos: pagamentos,
          p_cliente: cliente,
        });
      }
      if (resposta.error || !resposta.data) {
        const msg = resposta.error?.message ?? "Não foi possível confirmar a venda.";
        setErro(msg);
        if (/stock/i.test(msg)) {
          setPasso("quantidade");
          router.refresh();
        }
        return;
      }
      setResultado(resposta.data as unknown as ConfirmarVendaResultado);
      setLinhas([]);
      setEsperaAtual(null);
      resetPag();
      setPasso("feito");
      await carregarEspera();
    } finally {
      enviando.current = false;
      setAEnviar(false);
    }
  }

  function voltarProdutos() {
    if (linhas.length > 0) setFolha("saida");
    else router.push("/");
  }

  if (passo === "feito" && resultado) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 bg-bege px-4 pb-40 pt-8 text-carvao">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-verde text-bege"><Check size={26} /></span>
          <h1 className="text-xl font-semibold">Venda confirmada</h1>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-cinza p-4">
          <div className="flex justify-between"><span>Total</span><span className="text-2xl font-semibold">{formatarCent(paraCentimos(resultado.total))}</span></div>
          <div className="flex justify-between"><span>Troco</span><span className="text-2xl font-semibold">{formatarCent(paraCentimos(resultado.troco))}</span></div>
          {resultado.fiado > 0 ? (
            <div className="flex justify-between"><span>Fiado</span><span className="text-2xl font-semibold text-vermelho">{formatarCent(paraCentimos(resultado.fiado))}</span></div>
          ) : null}
        </div>
        <Button fixo onClick={() => window.location.reload()}>Nova venda</Button>
      </main>
    );
  }

  return (
    <>
      <EsconderNavegacao />
      {aviso ? <Toast message={aviso} onClose={fecharAviso} /> : null}
      {passo === "produtos" ? (
        <TelaProdutos
          produtos={produtos}
          busca={busca}
          selecionados={selecionados}
          nEspera={espera.length}
          erro={erro}
          onBusca={setBusca}
          onAlternar={alternarProduto}
          onEspera={() => setFolha("espera")}
          onVoltar={voltarProdutos}
          onContinuar={() => { setErro(""); setPasso("quantidade"); }}
        />
      ) : null}
      {passo === "quantidade" ? (
        <TelaQuantidade linhas={L} total={total} valido={linhasValidas} erro={erro} onQtd={mudarQtd} onVoltar={() => setPasso("produtos")} onContinuar={() => { setErro(""); setPasso("pagamento"); }} />
      ) : null}
      {passo === "pagamento" ? (
        <TelaPagamento
          linhas={L}
          total={total}
          sel={sel}
          val={val}
          fiadoCent={fiadoCent}
          recebido={recebido}
          troco={resumo.troco}
          excedeBanco={resumo.troco > 0 && !resumo.valido}
          pago={resumoNominal.pago}
          falta={resumoNominal.falta}
          clientes={clientes}
          clienteId={clienteId}
          podeContinuar={podeRever}
          onModo={alternarModo}
          onVal={(m, t) => setVal((v) => ({ ...v, [m]: t }))}
          onRecebido={setRecebido}
          onCliente={setClienteId}
          onNovoCliente={() => { setErroCliente(""); setFolha("cliente"); }}
          onVoltar={() => setPasso("quantidade")}
          onContinuar={() => { setErro(""); setPasso("confirmar"); }}
        />
      ) : null}
      {passo === "confirmar" ? (
        <TelaConfirmacao
          linhas={L}
          total={total}
          formas={formas}
          troco={resumo.troco}
          clienteNome={clienteNome}
          erro={erro}
          aEnviar={aEnviar}
          onVoltar={() => setPasso("pagamento")}
          onConfirmar={() => void confirmar()}
          onEditar={() => { setErro(""); setPasso("quantidade"); }}
          onEspera={() => void porEmEspera(false)}
        />
      ) : null}

      {folha === "cliente" ? <FolhaNovoCliente erro={erroCliente} onFechar={() => setFolha("")} onCriar={criarCliente} /> : null}

      {folha === "saida" ? (
        <Folha titulo="Sair da venda" onFechar={() => setFolha("")}>
          <Button onClick={() => void porEmEspera(true)}>Pôr em espera</Button>
          <Button variante="perigo" onClick={() => router.push("/")}>Descartar</Button>
        </Folha>
      ) : null}

      {folha === "espera" ? (
        <Folha titulo="Em espera" onFechar={() => setFolha("")}>
          {espera.length === 0 && esperaEstado === "a_carregar" ? <p role="status">A carregar vendas em espera.</p> : null}
          {espera.length === 0 && esperaEstado === "ok" ? <p>Sem vendas em espera.</p> : null}
          {erro ? <p role="alert" className="text-sm text-vermelho">{erro}</p> : null}
          {esperaEstado === "erro" || erro === MSG_ESPERA_GUARDADA ? <Button onClick={() => void carregarEspera()}>Recarregar lista</Button> : null}
          {espera.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-2xl border border-cinza bg-branco p-4">
              <button type="button" onClick={() => void retomar(e.id)} className="flex flex-1 flex-col items-start text-left">
                <span className="font-semibold">{formatarCent(totalDe(e.linhas))}</span>
                <span className="text-sm">{e.linhas.length} produtos · {new Date(e.criadoEm).toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Luanda" })}</span>
              </button>
              <button type="button" aria-label="Apagar" onClick={() => void apagarEspera(e.id)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza"><Trash2 size={20} /></button>
            </div>
          ))}
        </Folha>
      ) : null}
    </>
  );
}
