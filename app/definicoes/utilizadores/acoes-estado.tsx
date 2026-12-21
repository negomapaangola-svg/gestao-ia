"use client";
import { useActionState, useEffect, useState } from "react";
import { alterarEstadoFuncionario } from "./actions";

type Pendente = "suspenso" | "desligado";

const TEXTO: Record<Pendente, { titulo: string; confirmar: string; cor: string }> = {
  suspenso: { titulo: "Motivo da suspensão", confirmar: "Confirmar suspensão", cor: "bg-[#D4A017] text-carvao" },
  desligado: { titulo: "Motivo do bloqueio", confirmar: "Confirmar bloqueio", cor: "bg-vermelho text-branco" },
};

export function AcoesEstado({ id, estado }: { id: string; estado: string }) {
  const [pendente, setPendente] = useState<Pendente | null>(null);
  const [res, acao] = useActionState(alterarEstadoFuncionario.bind(null, id), undefined);
  useEffect(() => {
    if (res?.ok) setPendente(null);
  }, [res]);
  if (pendente) {
    const t = TEXTO[pendente];
    return (
      <form action={acao} className="flex flex-col gap-3">
        <input type="hidden" name="estado" value={pendente} />
        <label htmlFor="motivo" className="text-sm">
          {t.titulo}
        </label>
        <textarea id="motivo" name="motivo" required minLength={3} maxLength={500} rows={3} className="rounded-xl border border-cinza bg-bege p-3 text-base" />
        {res?.erro ? <span className="text-sm text-vermelho">{res.erro}</span> : null}
        <button type="submit" className={`h-12 w-full rounded-xl text-base font-semibold ${t.cor}`}>
          {t.confirmar}
        </button>
        <button type="button" onClick={() => setPendente(null)} className="h-12 w-full rounded-xl border border-cinza text-base">
          Cancelar
        </button>
      </form>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {estado === "ativo" ? (
        <button type="button" onClick={() => setPendente("suspenso")} className="h-12 w-full rounded-xl bg-[#D4A017] text-base font-semibold text-carvao">
          Suspender
        </button>
      ) : (
        <form action={acao}>
          <input type="hidden" name="estado" value="ativo" />
          <button type="submit" className="h-12 w-full rounded-xl border border-verde text-base font-semibold">
            Reativar
          </button>
        </form>
      )}
      <button type="button" onClick={() => setPendente("desligado")} className="h-12 w-full rounded-xl bg-vermelho text-base font-semibold text-branco">
        Bloquear
      </button>
      {res?.erro ? <span className="text-sm text-vermelho">{res.erro}</span> : null}
      <span className="text-sm">Bloquear é definitivo: o funcionário não volta a trabalhar no sistema.</span>
    </div>
  );
}
