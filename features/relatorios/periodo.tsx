"use client";
import { useState } from "react";
import { Card } from "@/components/ui";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fundoLucro } from "./apresentacao";

type Valores = { vendas: number; lucro: number; despesas: number };

// Os dois conjuntos de valores chegam do servidor: a troca e instantanea, sem pedido nem Calcular.
export function PeriodoVisao({ mes, semana }: { mes: Valores; semana: Valores | null }) {
  const [modo, setModo] = useState<"semana" | "mes">("mes");
  const v = modo === "semana" && semana ? semana : mes;
  const botao = (m: "semana" | "mes", texto: string, desativado = false) => (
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
        {botao("semana", "Semana", semana === null)}
        {botao("mes", "Mês")}
      </div>
      <Card className={fundoLucro(v.lucro)}>
        <h2 className="text-sm font-semibold text-carvao">{modo === "semana" && semana ? "Visão da Semana" : "Visão do Mês"}</h2>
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
