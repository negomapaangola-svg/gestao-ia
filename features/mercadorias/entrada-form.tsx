"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { registarEntrada } from "./acoes";
import { formatarQuantidade, margem, rotuloArmazem } from "./util";
import { lerPrecoMercadoria, lerQuantidadeMercadoria } from "./valores";
import type { Armazem, Unidade } from "./tipos";

type ProdutoOpcao = { id: string; nome: string; unidade: Unidade; preco_venda: number };
type Props = {
  produtos: ProdutoOpcao[];
  armazens: Armazem[];
  produtoInicial?: string;
  erroLista?: boolean;
  erroArmazens?: boolean;
};

const NOVO = "__novo__";
const CAMPO =
  "h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde";

function kzParaTexto(valor: number): string {
  return String(valor).replace(".", ",");
}

function dataPortuguesa(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export function EntradaForm({ produtos, armazens, produtoInicial, erroLista = false, erroArmazens = false }: Props) {
  const router = useRouter();
  const inicial = produtos.find((p) => p.id === produtoInicial);
  const [passo, setPasso] = useState<1 | 2>(1);
  const [produtoId, setProdutoId] = useState(inicial?.id ?? "");
  const [nome, setNome] = useState("");
  const [unidadeNovo, setUnidadeNovo] = useState<Unidade>("pcs");
  const [qtd, setQtd] = useState("");
  const [custo, setCusto] = useState("");
  const [venda, setVenda] = useState(inicial ? kzParaTexto(inicial.preco_venda) : "");
  const [validade, setValidade] = useState("");
  const [armazemId, setArmazemId] = useState(armazens[0]?.id ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();

  const existente = produtos.find((p) => p.id === produtoId);
  const novo = produtoId === NOVO;
  const unidade: Unidade | null = novo ? unidadeNovo : (existente?.unidade ?? null);
  const leituraQtd = unidade && qtd.trim() !== "" ? lerQuantidadeMercadoria(qtd, unidade) : null;
  const leituraCusto = custo.trim() !== "" ? lerPrecoMercadoria(custo) : null;
  const leituraVenda = venda.trim() !== "" ? lerPrecoMercadoria(venda) : null;
  const q = leituraQtd?.ok ? leituraQtd.valor / 1000 : null;
  const c = leituraCusto?.ok ? leituraCusto.valor / 100 : null;
  const v = leituraVenda?.ok ? leituraVenda.valor / 100 : null;
  const m = margem(v, c);
  const erroQtd = leituraQtd && !leituraQtd.ok ? leituraQtd.erro : undefined;
  const erroCusto = leituraCusto && !leituraCusto.ok ? leituraCusto.erro : undefined;
  const erroVenda = leituraVenda && !leituraVenda.ok ? leituraVenda.erro : undefined;
  const passo1Ok = !!unidade && (!novo || nome.trim().length > 0) && q !== null && c !== null && v !== null;
  const nomeProduto = novo ? nome.trim() : (existente?.nome ?? "");

  function escolherProduto(id: string) {
    setProdutoId(id);
    const p = produtos.find((x) => x.id === id);
    if (p && venda === "") setVenda(kzParaTexto(p.preco_venda));
  }

  function confirmar() {
    if (!unidade || q === null || c === null || v === null || !armazemId) return;
    setErro(null);
    iniciar(async () => {
      const r = await registarEntrada({
        armazemId,
        quantidade: q,
        custo: c,
        precoVenda: v,
        validade: validade || null,
        produtoId: novo ? null : produtoId,
        nome: novo ? nome.trim() : null,
        unidade: novo ? unidade : null,
      });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      router.push("/mercadorias");
      router.refresh();
    });
  }

  const blocoMargem = (
    <div className="flex items-center justify-between border-b border-cinza py-3">
      <span className="text-base text-carvao">Margem</span>
      <span className={cn("text-base font-semibold", m !== null && m < 0 ? "text-vermelho" : "text-verde")}>
        {m === null ? "-" : formatarKz(m)}
      </span>
    </div>
  );

  if (erroLista || erroArmazens) {
    return (
      <section className="flex flex-col gap-4">
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-vermelho p-4 text-carvao">
          <p className="text-sm">
            {erroLista ? "Não foi possível consultar as mercadorias." : "Não foi possível consultar os armazéns."}
          </p>
          <Button variante="secundario" type="button" onClick={() => router.refresh()}>
            Tentar novamente
          </Button>
        </div>
      </section>
    );
  }

  if (passo === 1) {
    return (
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="produto" className="text-sm text-carvao">
            Produto
          </label>
          <select id="produto" value={produtoId} onChange={(e) => escolherProduto(e.target.value)} className={CAMPO}>
            <option value="">Escolher produto</option>
            <option value={NOVO}>Novo produto</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.unidade})
              </option>
            ))}
          </select>
        </div>

        {novo ? (
          <>
            <Input rotulo="Nome" name="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
            <div className="flex flex-col gap-1">
              <label htmlFor="unidade" className="text-sm text-carvao">
                Unidade
              </label>
              <select
                id="unidade"
                value={unidadeNovo}
                onChange={(e) => setUnidadeNovo(e.target.value as Unidade)}
                className={CAMPO}
              >
                <option value="pcs">pcs</option>
                <option value="kg">kg</option>
                <option value="ltrs">ltrs</option>
              </select>
            </div>
          </>
        ) : null}

        <Input
          rotulo={`Quantidade${unidade ? ` (${unidade})` : ""}`}
          name="quantidade"
          inputMode={unidade === "pcs" ? "numeric" : "decimal"}
          value={qtd}
          onChange={(e) => setQtd(e.target.value)}
          erro={erroQtd}
        />
        <Input
          rotulo="Custo por unidade (Kz)"
          name="custo"
          inputMode="decimal"
          value={custo}
          onChange={(e) => setCusto(e.target.value)}
          erro={erroCusto}
        />
        <Input
          rotulo="Preço de venda (Kz)"
          name="venda"
          inputMode="decimal"
          value={venda}
          onChange={(e) => setVenda(e.target.value)}
          erro={erroVenda}
        />
        {blocoMargem}
        <Input
          rotulo="Validade (opcional)"
          name="validade"
          type="date"
          value={validade}
          onChange={(e) => setValidade(e.target.value)}
        />
        <div className="h-32" />
        <Button fixo disabled={!passo1Ok} onClick={() => setPasso(2)}>
          Continuar
        </Button>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div>
        <p className="border-b border-cinza py-3 text-base font-medium text-carvao">{nomeProduto}</p>
        <p className="border-b border-cinza py-3 text-base text-carvao">
          {unidade && q !== null ? formatarQuantidade(q, unidade) : ""} a {formatarKz(v ?? 0)}
        </p>
        <p className="border-b border-cinza py-3 text-base text-carvao">Custo {formatarKz(c ?? 0)}</p>
        {blocoMargem}
        {validade ? (
          <p className="border-b border-cinza py-3 text-base text-carvao">Validade {dataPortuguesa(validade)}</p>
        ) : null}
      </div>

      <div className="flex gap-2" role="group" aria-label="Armazém">
        {armazens.map((a, i) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={armazemId === a.id}
            onClick={() => setArmazemId(a.id)}
            className={cn(
              "h-12 flex-1 rounded-xl border border-cinza px-3 text-sm text-carvao",
              armazemId === a.id && "bg-cinza font-semibold",
            )}
          >
            {rotuloArmazem(a.nome, i)}
          </button>
        ))}
      </div>

      {erro ? <p className="text-sm text-vermelho">{erro}</p> : null}
      <button type="button" onClick={() => setPasso(1)} className="h-12 text-sm text-carvao underline">
        Voltar
      </button>
      <div className="h-32" />
      <Button fixo disabled={pendente || !armazemId} onClick={confirmar}>
        {pendente ? "A confirmar" : "Confirmar"}
      </Button>
    </section>
  );
}
