import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

type Evento = { id: string; acao: string; motivo: string | null; feito_por_nome: string | null; feito_em: string };
const rotulos: Record<string, string> = { registo: "Registo", edicao: "Edição da ficha", estado: "Mudança de estado", papel: "Mudança de papel", salario: "Alteração salarial" };
const dataLuanda = new Intl.DateTimeFormat("pt-PT", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Luanda" });

export async function Historico({ lojaId, funcionarioId }: { lojaId: string; funcionarioId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("historico_funcionario", { p_loja: lojaId, p_funcionario: funcionarioId, p_limite: 20 });
  const eventos = (data ?? []) as Evento[];
  function lista(itens: Evento[]) {
    return <ol className="space-y-2">{itens.map((evento) => (
      <li key={evento.id} className="break-words text-sm">
        <p className="font-medium">{rotulos[evento.acao] ?? "Alteração"}</p>
        <p>{evento.feito_por_nome ?? "Autor não identificado"} · <time dateTime={evento.feito_em}>{dataLuanda.format(new Date(evento.feito_em))}</time></p>
        {evento.motivo ? <p>Motivo: {evento.motivo}</p> : null}
      </li>
    ))}</ol>;
  }
  return (
    <Card>
      <section aria-labelledby="titulo-historico" className="space-y-3">
        <h2 id="titulo-historico" className="font-semibold">Histórico de alterações</h2>
        {error ? <p className="text-sm">Histórico indisponível neste momento.</p> : eventos.length === 0 ? <p className="text-sm">Ainda não há alterações registadas.</p> : lista(eventos.slice(0, 7))}
        {!error && eventos.length > 7 ? (
          <details className="space-y-2">
            <summary className="cursor-pointer py-2 text-sm font-medium">Ver mais</summary>
            {lista(eventos.slice(7))}
            {eventos.length === 20 ? <p className="text-sm">A mostrar os 20 registos mais recentes.</p> : null}
          </details>
        ) : null}
      </section>
    </Card>
  );
}
