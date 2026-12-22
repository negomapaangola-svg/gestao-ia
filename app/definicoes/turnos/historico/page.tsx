import Link from "next/link";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { descreverEvento, formatarQuando, type EventoTurno } from "./descricao";

type Props = { searchParams: Promise<{ todos?: string }> };

export default async function HistoricoTurnos({ searchParams }: Props) {
  const ctx = await exigirContexto(["dono"]);
  const sp = await searchParams;
  const limite = sp.todos ? 100 : 7;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("historico_turnos", { p_loja: ctx.lojaId, p_limite: limite });
  const eventos = (data ?? []) as EventoTurno[];
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Histórico de turnos</h1>
      {error ? <p className="text-sm text-vermelho">{error.message}</p> : null}
      {!error && eventos.length === 0 ? <p className="text-sm">Ainda não há alterações a turnos nem à tolerância.</p> : null}
      {eventos.map((e) => (
        <Card key={e.id} className="flex flex-col gap-1">
          <span className="font-semibold">{descreverEvento(e)}</span>
          <span className="text-sm">
            {e.feito_por_nome ?? "Dono"} · {formatarQuando(e.feito_em)}
          </span>
        </Card>
      ))}
      {!sp.todos && eventos.length === limite ? (
        <Link href="/definicoes/turnos/historico?todos=1" className="text-sm font-semibold">
          Ver mais
        </Link>
      ) : null}
      <Link href="/definicoes/turnos" className="text-sm">
        Voltar a Turnos
      </Link>
    </main>
  );
}
