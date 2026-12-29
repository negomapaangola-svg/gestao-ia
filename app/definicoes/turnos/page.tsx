import Link from "next/link";
import { ChevronRight, History } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { guardarTolerancia, guardarTurno } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; erro?: string }> };

export default async function DefinicoesTurnos({ searchParams }: Props) {
  const ctx = await exigirContexto(["dono"]);
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: turnos } = await supabase
    .from("turnos")
    .select("id, nome, hora_inicio, hora_fim, ativo")
    .eq("loja_id", ctx.lojaId)
    .order("hora_inicio");
  const { data: cfg } = await supabase.from("turnos_config").select("tolerancia_min").eq("loja_id", ctx.lojaId).maybeSingle();
  const lista = turnos ?? [];
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes/utilizadores" />
      <h1 className="text-xl font-semibold">Turnos</h1>
      {sp.erro ? <p className="text-sm text-vermelho">{sp.erro}</p> : null}
      {sp.ok ? <p className="text-sm text-carvao">Alterações guardadas.</p> : null}
      <form action={guardarTolerancia}>
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Tolerância</h2>
          <Input rotulo="Minutos depois do início (0 a 120)" name="tolerancia" id="tolerancia" type="number" inputMode="numeric" min={0} max={120} step={1} defaultValue={cfg?.tolerancia_min ?? 0} required />
          <BotaoSubmit variante="secundario">Guardar tolerância</BotaoSubmit>
        </Card>
      </form>
      {lista.map((t) => (
        <form key={t.id} action={guardarTurno}>
          <input type="hidden" name="id" value={t.id} />
          <Card className="flex flex-col gap-4">
            <Input rotulo="Nome do turno" name="nome" id={`nome_${t.id}`} defaultValue={t.nome} maxLength={60} required />
            <div className="grid grid-cols-2 gap-4">
              <Input rotulo="Início" name="inicio" id={`inicio_${t.id}`} type="time" defaultValue={String(t.hora_inicio).slice(0, 5)} required />
              <Input rotulo="Fim" name="fim" id={`fim_${t.id}`} type="time" defaultValue={String(t.hora_fim).slice(0, 5)} required />
            </div>
            {String(t.hora_fim) < String(t.hora_inicio) ? <p className="text-sm">Termina no dia seguinte.</p> : null}
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="ativo" defaultChecked={t.ativo} className="h-5 w-5" /> Ativo
            </label>
            <BotaoSubmit variante="secundario">Guardar turno</BotaoSubmit>
          </Card>
        </form>
      ))}
      <form action={guardarTurno}>
        <Card className="flex flex-col gap-4">
          <h2 className="font-semibold">Novo turno</h2>
          <Input rotulo="Nome do turno" name="nome" id="novo_nome" maxLength={60} required />
          <div className="grid grid-cols-2 gap-4">
            <Input rotulo="Início" name="inicio" id="novo_inicio" type="time" required />
            <Input rotulo="Fim" name="fim" id="novo_fim" type="time" required />
          </div>
          <p className="text-sm">Se o fim for antes do início, o turno termina no dia seguinte.</p>
          <BotaoSubmit>Adicionar turno</BotaoSubmit>
        </Card>
      </form>
      <Link href="/definicoes/turnos/historico">
        <Card className="flex items-center justify-between">
          <span className="flex items-center gap-3">
            <History size={22} strokeWidth={1.8} /> Histórico de alterações
          </span>
          <ChevronRight size={20} />
        </Card>
      </Link>
    </main>
  );
}
