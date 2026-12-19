"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Banknote, Check, ChevronLeft, CreditCard, ArrowLeftRight, Minus, Plus, Search, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import {
  formatarCent,
  formatarQtd,
  paraCentimos,
  parseCentimos,
  parseMilesimas,
  resumoPagamento,
  totalLinhaCent,
  type Unidade,
} from "./calculo";
import type { ConfirmarVendaResultado } from "./tipos";

export type ProdutoLinha = { produtoId: string; armazemId: string; armazemNome: string; nome: string; unidade: Unidade; precoCent: number; stockMil: number };
export type ClienteOpcao = { id: string; nome: string };
type Linha = ProdutoLinha & { qtdTexto: string };
type Espera = { id: string; criadoEm: string; revisao: number; linhas: Linha[] };
type EsperaAntiga = { id: string; criadoEm: string; linhas: Linha[] };
type ItemEspera = { produto_id: string; armazem_id: string; quantidade: number };
type LinhaServidor = { id: string; itens: ItemEspera[]; revisao: number; atualizado_em: string };
type Passo = "produtos" | "pagamento" | "confirmar" | "feito";
type EsperaEstado = "a_carregar" | "ok" | "erro";

const chaveAntiga = (lojaId: string) => `gestao-ia:vendas-espera:${lojaId}`;
const MSG_ESPERA = "Nao foi possivel carregar as vendas em espera.";
const classeCampo = "h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde";

function qtdMil(l: Linha): number {
  return parseMilesimas(l.qtdTexto, l.unidade) ?? 0;
}
function totalDe(linhas: Linha[]): number {
  return linhas.reduce((s, l) => s + totalLinhaCent(qtdMil(l), l.precoCent), 0);
}
function itensDe(linhas: Linha[]): ItemEspera[] {
  return linhas.map((l) => ({ produto_id: l.produtoId, armazem_id: l.armazemId, quantidade: qtdMil(l) / 1000 }));
}
function linhasDe(itens: ItemEspera[], produtos: ProdutoLinha[]): Linha[] {
  return itens.flatMap((i) => {
    const p = produtos.find((x) => x.produtoId === i.produto_id && x.armazemId === i.armazem_id);
    return p ? [{ ...p, qtdTexto: formatarQtd(Math.round(i.quantidade * 1000), p.unidade) }] : [];
  });
}

export default function VendasCliente({ lojaId, produtos, clientes: clientesIniciais }: { lojaId: string; produtos: ProdutoLinha[]; clientes: ClienteOpcao[] }) {
  const [aba, setAba] = useState<"nova" | "espera">("nova");
  const [passo, setPasso] = useState<Passo>("produtos");
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [busca, setBusca] = useState("");
  const [verMais, setVerMais] = useState(false);
  const [espera, setEspera] = useState<Espera[]>([]);
  const [esperaEstado, setEsperaEstado] = useState<EsperaEstado>("a_carregar");
  const [esperaAtual, setEsperaAtual] = useState<{ id: string; revisao: number } | null>(null);
  const [din, setDin] = useState("");
  const [tpa, setTpa] = useState("");
  const [tra, setTra] = useState("");
  const [fia, setFia] = useState("");
  const [clientes, setClientes] = useState<ClienteOpcao[]>(clientesIniciais);
  const [clienteId, setClienteId] = useState("");
  const [novo, setNovo] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoTel, setNovoTel] = useState("");
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const [resultado, setResultado] = useState<ConfirmarVendaResultado | null>(null);

  const carregarEspera = useCallback(async () => {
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
      return;
    }
    const lista = (data ?? []) as unknown as LinhaServidor[];
    setEspera(lista.map((r) => ({ id: r.id, criadoEm: r.atualizado_em, revisao: r.revisao, linhas: linhasDe(r.itens, produtos) })));
    setEsperaEstado("ok");
    setErro((e) => (e === MSG_ESPERA ? "" : e));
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
        // JSON invalido no localStorage: mantem-se sem apagar para nao perder dados.
      }
      await carregarEspera();
    }
    void iniciar();
  }, [lojaId, carregarEspera]);

  const total = useMemo(() => totalDe(linhas), [linhas]);
  const pagamento = useMemo(
    () => ({ dinheiro: parseCentimos(din), tpa: parseCentimos(tpa), transferencia: parseCentimos(tra), fiado: parseCentimos(fia) }),
    [din, tpa, tra, fia],
  );
  const resumo = useMemo(() => resumoPagamento(total, pagamento), [total, pagamento]);

  const linhasValidas = linhas.length > 0 && linhas.every((l) => qtdMil(l) > 0 && qtdMil(l) <= l.stockMil);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return produtos.filter((p) => p.stockMil > 0 && (t === "" || p.nome.toLowerCase().includes(t)));
  }, [produtos, busca]);
  const visiveis = verMais ? filtrados : filtrados.slice(0, 7);

  function adicionar(p: ProdutoLinha) {
    setLinhas((atual) => {
      const i = atual.findIndex((l) => l.produtoId === p.produtoId && l.armazemId === p.armazemId);
      if (i >= 0) {
        return atual.map((l, k) => (k === i ? { ...l, qtdTexto: formatarQtd(Math.min(qtdMil(l) + 1000, l.stockMil), l.unidade) } : l));
      }
      return [...atual, { ...p, qtdTexto: "1" }];
    });
  }
  function mudarQtd(i: number, texto: string) {
    setLinhas((atual) => atual.map((l, k) => (k === i ? { ...l, qtdTexto: texto } : l)));
  }
  function passoQtd(i: number, sinal: 1 | -1) {
    setLinhas((atual) =>
      atual.map((l, k) => {
        if (k !== i) return l;
        const delta = l.unidade === "pcs" ? 1000 : 500;
        const novoValor = Math.max(0, qtdMil(l) + sinal * delta);
        return { ...l, qtdTexto: formatarQtd(novoValor, l.unidade) };
      }),
    );
  }
  function remover(i: number) {
    setLinhas((atual) => atual.filter((_, k) => k !== i));
  }
  function limparPagamento() {
    setDin("");
    setTpa("");
    setTra("");
    setFia("");
    setClienteId("");
    setNovo(false);
    setErro("");
  }

  // Guarda o carrinho atual no servidor: atualiza o rascunho retomado ou cria um novo.
  async function guardarCarrinho(): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.rpc("guardar_venda_em_espera", {
      p_loja: lojaId,
      p_id: esperaAtual ? esperaAtual.id : crypto.randomUUID(),
      p_revisao: esperaAtual ? esperaAtual.revisao : 0,
      p_itens: itensDe(linhas),
    });
    if (error) {
      setErro(error.message);
      return false;
    }
    return true;
  }

  async function porEmEspera() {
    if (linhas.length === 0) return;
    setErro("");
    if (!(await guardarCarrinho())) return;
    setLinhas([]);
    setEsperaAtual(null);
    limparPagamento();
    setPasso("produtos");
    await carregarEspera();
  }

  async function retomar(id: string) {
    const alvo = espera.find((e) => e.id === id);
    if (!alvo) return;
    setErro("");
    if (linhas.length > 0 && !(await guardarCarrinho())) return;
    if (alvo.linhas.length === 0) {
      setErro("Os produtos desta venda ja nao estao disponiveis.");
      await carregarEspera();
      return;
    }
    setLinhas(alvo.linhas);
    setEsperaAtual({ id: alvo.id, revisao: alvo.revisao });
    limparPagamento();
    setPasso("produtos");
    setAba("nova");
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
    await carregarEspera();
  }

  async function criarCliente() {
    const nome = novoNome.trim();
    if (!nome) {
      setErro("Escreva o nome do cliente.");
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clientes")
      .insert({ loja_id: lojaId, nome, telefone: novoTel.trim() || null })
      .select("id, nome")
      .single();
    if (error || !data) {
      setErro("Nao foi possivel criar o cliente.");
      return;
    }
    const c = data as ClienteOpcao;
    setClientes((l) => [...l, c].sort((a, b) => a.nome.localeCompare(b.nome)));
    setClienteId(c.id);
    setNovo(false);
    setNovoNome("");
    setNovoTel("");
    setErro("");
  }

  async function confirmar() {
    setErro("");
    if (pagamento.fiado > 0 && !clienteId) {
      setErro("Escolha o cliente para o fiado.");
      return;
    }
    setAEnviar(true);
    const supabase = createClient();
    const pagamentos = [
      { metodo: "dinheiro", valor: pagamento.dinheiro / 100 },
      { metodo: "tpa", valor: pagamento.tpa / 100 },
      { metodo: "transferencia", valor: pagamento.transferencia / 100 },
      { metodo: "fiado", valor: pagamento.fiado / 100 },
    ].filter((p) => p.valor > 0);
    const cliente = pagamento.fiado > 0 ? clienteId : undefined;

    let resposta: { data: unknown; error: { message: string } | null };
    if (esperaAtual) {
      // Atualiza o rascunho retomado e conclui-o; confirmar_venda continua a ser o unico ponto que efetiva.
      const guardado = await supabase.rpc("guardar_venda_em_espera", {
        p_loja: lojaId,
        p_id: esperaAtual.id,
        p_revisao: esperaAtual.revisao,
        p_itens: itensDe(linhas),
      });
      if (guardado.error || typeof guardado.data !== "number") {
        setAEnviar(false);
        setErro(guardado.error?.message ?? "Nao foi possivel atualizar a venda em espera.");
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
        p_itens: itensDe(linhas),
        p_pagamentos: pagamentos,
        p_cliente: cliente,
      });
    }
    setAEnviar(false);
    if (resposta.error || !resposta.data) {
      setErro(resposta.error?.message ?? "Nao foi possivel confirmar a venda.");
      return;
    }
    setResultado(resposta.data as unknown as ConfirmarVendaResultado);
    setLinhas([]);
    setEsperaAtual(null);
    limparPagamento();
    setPasso("feito");
    await carregarEspera();
  }

  function novaVenda() {
    setResultado(null);
    setPasso("produtos");
    setAba("nova");
    window.location.reload();
  }

  const cabecalho = (titulo: string, voltar?: () => void) => (
    <div className="flex items-center gap-2">
      {voltar ? (
        <button type="button" onClick={voltar} aria-label="Voltar" className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza">
          <ChevronLeft size={22} />
        </button>
      ) : null}
      <h1 className="text-xl font-semibold text-carvao">{titulo}</h1>
    </div>
  );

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
        <Button fixo onClick={novaVenda}>Nova venda</Button>
      </main>
    );
  }

  if (passo === "pagamento") {
    const linhasPag = [
      { rotulo: "Dinheiro", icone: <Banknote size={22} />, valor: din, set: setDin },
      { rotulo: "TPA", icone: <CreditCard size={22} />, valor: tpa, set: setTpa },
      { rotulo: "Transferência", icone: <ArrowLeftRight size={22} />, valor: tra, set: setTra },
      { rotulo: "Cliente (fiado)", icone: <UserRound size={22} />, valor: fia, set: setFia },
    ];
    const pct = total > 0 ? Math.min(100, Math.round((Math.min(resumo.pago, total) / total) * 100)) : 0;
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-bege px-4 pb-44 pt-6 text-carvao">
        {cabecalho("Pagamento", () => setPasso("produtos"))}
        <div className="flex justify-between rounded-2xl border border-cinza p-4">
          <span>Total</span>
          <span className="text-2xl font-semibold">{formatarCent(total)}</span>
        </div>
        <div className="flex flex-col gap-3">
          {linhasPag.map((p) => (
            <label key={p.rotulo} className="flex items-center gap-3">
              <span className="flex w-40 items-center gap-2 text-base">{p.icone}{p.rotulo}</span>
              <input inputMode="decimal" placeholder="0" value={p.valor} onChange={(e) => p.set(e.target.value)} className={classeCampo} />
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border border-cinza p-4">
          <div className="h-3 w-full overflow-hidden rounded-full bg-cinza">
            <div className="h-full bg-verde" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between">
            <span>Pago <strong className="text-carvao">{formatarCent(Math.min(resumo.pago, total))}</strong></span>
            <span className={resumo.falta > 0 ? "text-vermelho" : "text-carvao"}>Falta pagar <strong>{formatarCent(resumo.falta)}</strong></span>
          </div>
          {resumo.troco > 0 ? <div className="flex justify-between"><span>Troco</span><strong>{formatarCent(resumo.troco)}</strong></div> : null}
          {resumo.troco > 0 && !resumo.valido ? <span className="text-sm text-vermelho">Só o dinheiro pode dar troco.</span> : null}
        </div>
        {resumo.falta > 0 ? (
          <Button variante="secundario" onClick={() => setFia(String((pagamento.fiado + resumo.falta) / 100).replace(".", ","))}>
            Resto para o Cliente
          </Button>
        ) : null}
        <Button fixo variante={resumo.valido ? "principal" : "secundario"} disabled={!resumo.valido} onClick={() => setPasso("confirmar")}>
          Continuar
        </Button>
      </main>
    );
  }

  if (passo === "confirmar") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col gap-5 bg-bege px-4 pb-44 pt-6 text-carvao">
        {cabecalho("Confirmar", () => setPasso("pagamento"))}
        <div className="flex flex-col gap-3 rounded-2xl border border-cinza p-4">
          {linhas.map((l) => (
            <div key={l.produtoId + l.armazemId} className="flex justify-between gap-3">
              <span>{l.nome} · {l.qtdTexto} {l.unidade}</span>
              <span>{formatarCent(totalLinhaCent(qtdMil(l), l.precoCent))}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-cinza pt-3 text-lg font-semibold"><span>Total</span><span>{formatarCent(total)}</span></div>
          <div className="flex justify-between"><span>Troco</span><strong>{formatarCent(resumo.troco)}</strong></div>
          {pagamento.fiado > 0 ? <div className="flex justify-between"><span>Fiado</span><strong className="text-vermelho">{formatarCent(pagamento.fiado)}</strong></div> : null}
        </div>
        {pagamento.fiado > 0 ? (
          <div className="flex flex-col gap-3">
            <label className="text-sm" htmlFor="cliente">Cliente</label>
            <select id="cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)} className={classeCampo}>
              <option value="">Escolher cliente</option>
              {clientes.map((c) => (<option key={c.id} value={c.id}>{c.nome}</option>))}
            </select>
            {novo ? (
              <div className="flex flex-col gap-3">
                <input placeholder="Nome" value={novoNome} onChange={(e) => setNovoNome(e.target.value)} className={classeCampo} />
                <input placeholder="Telefone" inputMode="tel" value={novoTel} onChange={(e) => setNovoTel(e.target.value)} className={classeCampo} />
                <Button variante="secundario" type="button" onClick={criarCliente}>Guardar cliente</Button>
              </div>
            ) : (
              <Button variante="secundario" type="button" onClick={() => setNovo(true)}><Plus size={20} />Novo cliente</Button>
            )}
          </div>
        ) : null}
        {erro ? <p className="text-vermelho">{erro}</p> : null}
        <Button fixo disabled={aEnviar || (pagamento.fiado > 0 && !clienteId)} onClick={confirmar}>
          {aEnviar ? "A confirmar" : "Confirmar venda"}
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-bege px-4 pb-44 pt-6 text-carvao">
      <div className="flex gap-2">
        <button type="button" onClick={() => setAba("nova")} className={`h-12 flex-1 rounded-xl border border-cinza text-base ${aba === "nova" ? "bg-cinza font-semibold" : ""}`}>Venda</button>
        <button type="button" onClick={() => { setAba("espera"); void carregarEspera(); }} className={`h-12 flex-1 rounded-xl border border-cinza text-base ${aba === "espera" ? "bg-cinza font-semibold" : ""}`}>Em espera ({espera.length})</button>
      </div>
      {erro ? <p className="text-vermelho">{erro}</p> : null}

      {aba === "espera" ? (
        <div className="flex flex-col gap-3">
          {espera.length === 0 && esperaEstado === "a_carregar" ? <p role="status">A carregar vendas em espera.</p> : null}
          {espera.length === 0 && esperaEstado === "ok" ? <p>Sem vendas em espera.</p> : null}
          {espera.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded-2xl border border-cinza p-4">
              <button type="button" onClick={() => void retomar(e.id)} className="flex flex-1 flex-col items-start text-left">
                <span className="font-semibold">{formatarCent(totalDe(e.linhas))}</span>
                <span className="text-sm">{e.linhas.length} produtos · {new Date(e.criadoEm).toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Luanda" })}</span>
              </button>
              <button type="button" aria-label="Apagar" onClick={() => void apagarEspera(e.id)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza"><Trash2 size={20} /></button>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="relative">
            <Search size={20} className="absolute left-4 top-3.5" />
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar produto" className={`${classeCampo} pl-12`} />
          </div>
          <div className="flex flex-col gap-2">
            {visiveis.map((p) => (
              <button key={p.produtoId + p.armazemId} type="button" onClick={() => adicionar(p)} className="flex items-center justify-between gap-3 rounded-2xl border border-cinza p-4 text-left active:bg-cinza">
                <span className="flex flex-col"><span className="font-semibold">{p.nome}</span><span className="text-sm">{p.armazemNome} · {formatarQtd(p.stockMil, p.unidade)} {p.unidade}</span></span>
                <span className="font-semibold">{formatarCent(p.precoCent)}</span>
              </button>
            ))}
            {filtrados.length === 0 ? <p>Sem produtos com stock.</p> : null}
            {!verMais && filtrados.length > 7 ? (
              <button type="button" onClick={() => setVerMais(true)} className="h-12 rounded-xl border border-cinza">Ver mais</button>
            ) : null}
          </div>

          {linhas.length > 0 ? (
            <div className="flex flex-col gap-3 border-t border-cinza pt-4">
              <h2 className="text-lg font-semibold">Carrinho</h2>
              {linhas.map((l, i) => {
                const q = qtdMil(l);
                const excede = q > l.stockMil;
                return (
                  <div key={l.produtoId + l.armazemId} className="flex flex-col gap-2 rounded-2xl border border-cinza p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{l.nome}</span>
                      <button type="button" aria-label="Remover" onClick={() => remover(i)}><Trash2 size={20} /></button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" aria-label="Menos" onClick={() => passoQtd(i, -1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza"><Minus size={20} /></button>
                      <input inputMode={l.unidade === "pcs" ? "numeric" : "decimal"} value={l.qtdTexto} onChange={(e) => mudarQtd(i, e.target.value)} className={`${classeCampo} text-center`} />
                      <span className="w-10 text-sm">{l.unidade}</span>
                      <button type="button" aria-label="Mais" onClick={() => passoQtd(i, 1)} className="flex h-12 w-12 items-center justify-center rounded-xl border border-cinza"><Plus size={20} /></button>
                    </div>
                    <div className="flex justify-between">
                      <span className={excede || q === 0 ? "text-sm text-vermelho" : "text-sm"}>
                        {excede ? `Só há ${formatarQtd(l.stockMil, l.unidade)} ${l.unidade}` : q === 0 ? (l.unidade === "pcs" ? "Só números inteiros" : "Quantidade inválida") : `${formatarQtd(q, l.unidade)} ${l.unidade} x ${formatarCent(l.precoCent)}`}
                      </span>
                      <span className="font-semibold">{formatarCent(totalLinhaCent(q, l.precoCent))}</span>
                    </div>
                  </div>
                );
              })}
              <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatarCent(total)}</span></div>
              <Button variante="secundario" onClick={() => void porEmEspera()}>Pôr em espera</Button>
            </div>
          ) : null}

          <Button fixo disabled={!linhasValidas} variante={linhasValidas ? "principal" : "secundario"} onClick={() => setPasso("pagamento")}>
            {linhasValidas ? `Pagar ${formatarCent(total)}` : "Escolha produtos"}
          </Button>
        </>
      )}
    </main>
  );
}
