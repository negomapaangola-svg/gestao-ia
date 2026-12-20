"use client";
import { useState } from "react";
import { Card } from "@/components/ui";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fundoLucro } from "./apresentacao";
import { GraficoDespesas, GraficoVendasLucro } from "./graficos";
import { Marcador } from "./metricas";
import type { Ponto } from "./dados";

type Valores = { vendas: number; lucro: number; despesas: number };
type Modo = "dia" | "semana" | "mes";
type Series = Record<Modo, Ponto[] | null>;
const TITULO: Record<Modo, string> = { dia: "Visão do Dia", semana: "Visão da Semana", mes: "Visão do Mês" };

function SemDados({ titulo }: { titulo: string }) {
  return (
    <>
      <h2 className="mb-2 text-sm font-semibold text-carvao">{titulo}</h2>
      <p className="text-sm text-carvao">Dados deste período ainda não disponíveis.</p>
    </>
  );
}

// Valores e series dos tres periodos chegam do servidor: a troca (visao e graficos) e instantanea, sem pedido nem Calcular.
export function PeriodoVisao({ dia, semana, mes, series }: { dia: Valores | null; semana: Valores | null; mes: Valores; series: Series }) {
  const [modo, setModo] = useState<Modo>("mes");
  const v = (modo === "dia" ? dia : modo === "semana" ? semana : mes) ?? mes;
  const serie = series[modo];
  const botao = (m: Modo, texto: string, desativado = false) => (
    <button
      type="button"
      aria-pressed={modo === m}
      disabled={desativado}
      onClick={() => setModo(m)}
      className={cn(
        "min-h-12 flex-1 rounded-2xl border border-cinza text-base font-medium disabled:opacity-50",
        modo === m ? "bg-carvao text-branco" : "bg-branco text-carvao",
      )}
    >
      {texto}
    </button>
  );
  return (
    <>
      <div className="flex gap-3">
        {botao("dia", "Dia", dia === null)}
        {botao("semana", "Semana", semana === null)}
        {botao("mes", "Mês")}
      </div>
      <Card className={fundoLucro(v.lucro)}>
        <h2 className="text-sm font-semibold text-carvao">{TITULO[modo]}</h2>
        <dl className="mt-3 space-y-2 text-carvao">
          <div className="flex justify-between"><dt className="flex items-center"><Marcador cor="vendas" />Vendas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.vendas)}</dd></div>
          <div className="flex justify-between"><dt className="flex items-center"><Marcador cor="lucro" />Lucro</dt><dd className="font-semibold tabular-nums">{formatarKz(v.lucro)}</dd></div>
          <div className="flex justify-between"><dt className="flex items-center"><Marcador cor="despesas" />Despesas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.despesas)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-carvao">Lucro = Venda - Custo - Despesas</p>
      </Card>
      <Card>{serie ? <GraficoVendasLucro key={`vl-${modo}`} serie={serie} /> : <SemDados titulo="Vendas vs Lucro" />}</Card>
      <Card>{serie ? <GraficoDespesas key={`d-${modo}`} serie={serie} /> : <SemDados titulo="Despesas" />}</Card>
    </>
  );
}
