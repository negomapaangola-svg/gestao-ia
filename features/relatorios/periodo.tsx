"use client";
import { useState } from "react";
import { Card } from "@/components/ui";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BarraLucro, SinalLucro } from "./cartao-lucro";
import { GraficoDespesas, GraficoVendasLucro } from "./graficos";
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
  // Sem valores do periodo escolhido nao se mostra outro periodo sob o mesmo titulo.
  const v: Valores | null = modo === "dia" ? dia : modo === "semana" ? semana : mes;
  const serie = series[modo];
  // Os botoes ficam sempre ativos: sem dados, o cartao explica em vez de um botao apagado sem motivo.
  const botao = (m: Modo, texto: string) => (
    <button
      type="button"
      aria-pressed={modo === m}
      onClick={() => setModo(m)}
      className={cn(
        "min-h-12 flex-1 rounded-2xl border border-cinza text-base font-medium",
        modo === m ? "bg-carvao text-branco" : "bg-branco text-carvao",
      )}
    >
      {texto}
    </button>
  );
  return (
    <>
      <div className="flex gap-3">
        {botao("dia", "Dia")}
        {botao("semana", "Semana")}
        {botao("mes", "Mês")}
      </div>
      <Card className="relative overflow-hidden">
        {v ? (
          <>
            <BarraLucro lucro={v.lucro} />
            <h2 className="text-sm font-semibold text-carvao">{TITULO[modo]}</h2>
            <dl className="mt-3 space-y-2 text-carvao">
              <div className="flex justify-between"><dt>Vendas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.vendas)}</dd></div>
              <div className="flex justify-between"><dt>Lucro</dt><dd className="font-semibold tabular-nums">{formatarKz(v.lucro)}</dd></div>
              <div className="flex justify-between"><dt>Despesas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.despesas)}</dd></div>
            </dl>
            <SinalLucro lucro={v.lucro} className="mt-2" />
            <p className="mt-1 text-xs text-carvao">Lucro = Venda - Custo - Despesas</p>
          </>
        ) : (
          <SemDados titulo={TITULO[modo]} />
        )}
      </Card>
      <Card>{serie ? <GraficoVendasLucro key={`vl-${modo}`} serie={serie} /> : <SemDados titulo="Vendas vs Lucro" />}</Card>
      <Card>{serie ? <GraficoDespesas key={`d-${modo}`} serie={serie} /> : <SemDados titulo="Despesas" />}</Card>
    </>
  );
}
