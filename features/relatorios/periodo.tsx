"use client";
import { useState } from "react";
import { Card } from "@/components/ui";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fundoLucro } from "./apresentacao";

type Valores = { vendas: number; lucro: number; despesas: number };
type Modo = "dia" | "semana" | "mes";
const TITULO: Record<Modo, string> = { dia: "Visão do Dia", semana: "Visão da Semana", mes: "Visão do Mês" };

// Os tres conjuntos de valores chegam do servidor: a troca e instantanea, sem pedido nem Calcular.
export function PeriodoVisao({ dia, semana, mes }: { dia: Valores | null; semana: Valores | null; mes: Valores }) {
  const [modo, setModo] = useState<Modo>("mes");
  const v = (modo === "dia" ? dia : modo === "semana" ? semana : mes) ?? mes;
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
          <div className="flex justify-between"><dt>Vendas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.vendas)}</dd></div>
          <div className="flex justify-between"><dt>Lucro</dt><dd className="font-semibold tabular-nums">{formatarKz(v.lucro)}</dd></div>
          <div className="flex justify-between"><dt>Despesas</dt><dd className="font-semibold tabular-nums">{formatarKz(v.despesas)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-carvao">Lucro = Venda - Custo - Despesas</p>
      </Card>
    </>
  );
}
