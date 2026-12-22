import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Etiqueta, ROTULO_ESTADO, tomEstado } from "@/components/ui/etiqueta";
import { AcoesEstado } from "../acoes-estado";
import type { Periodo } from "../campo-salario";
import { atribuirTurno } from "./atribuir-turno";
import { FormEditar } from "./form-editar";

type Salario = { salario_base: number | string; periodo: Periodo; periodo_usado: Periodo; dias_semana: number };

type Linha = {
  id: string;
  nome: string;
  telefone: string | null;
  funcao: string | null;
  papel: string;
  data_inicio: string;
  turno: string;
  estado: string;
  estado_motivo: string | null;
  estado_alterado_em: string | null;
  funcionarios_salario: Salario | Salario[] | null;
};

type TurnoLinha = { id: string; nome: string; hora_inicio: string; hora_fim: string; ativo: boolean };

function quando(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeStyle: "medium", timeZone: "Africa/Luanda" }).format(new Date(iso));
}

const hm = (v: string) => String(v).slice(0, 5);

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> };

export default async function Funcionario({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("funcionarios")
    .select("id, nome, telefone, funcao, papel, data_inicio, turno, estado, estado_motivo, estado_alterado_em, funcionarios_salario(salario_base, periodo, periodo_usado, dias_semana)")
    .eq("id", id)
    .eq("loja_id", ctx.lojaId)
    .maybeSingle();
  if (!data) notFound();
  const f = data as unknown as Linha;
  const dono = f.papel === "dono";
  const s = Array.isArray(f.funcionarios_salario) ? f.funcionarios_salario[0] : f.funcionarios_salario;
  // Consultas separadas: se a migracao 1005 ainda nao existir, a ficha continua a abrir sem o cartao do turno.
  const { data: atual } = await supabase.from("funcionarios").select("turno_id").eq("id", id).eq("loja_id", ctx.lojaId).maybeSingle();
  const { data: turnosData, error: erroTurnos } = await supabase.from("turnos").select("id, nome, hora_inicio, hora_fim, ativo").eq("loja_id", ctx.lojaId).order("hora_inicio");
  const turnoId = (atual as { turno_id: string | null } | null)?.turno_id ?? null;
  const turnos = ((turnosData ?? []) as TurnoLinha[]).filter((t) => t.ativo || t.id === turnoId);
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <BotaoVoltar href="/definicoes/utilizadores" />
        <Link href={`/definicoes/utilizadores/${f.id}/historico`} aria-label="Ver histórico de alterações" className="inline-flex h-11 w-11 items-center justify-center rounded-xl">
          <Clock size={22} strokeWidth={1.8} aria-hidden />
        </Link>
      </div>
      <h1 className="text-xl font-semibold">{f.nome}</h1>
      {dono ? <Etiqueta tom="dono">Dono</Etiqueta> : <Etiqueta tom={tomEstado(f.estado)}>{ROTULO_ESTADO[f.estado] ?? f.estado}</Etiqueta>}
      {sp.erro ? <p className="text-sm text-vermelho">{sp.erro}</p> : null}
      {sp.ok === "turno" ? <p className="text-sm text-carvao">Turno guardado.</p> : null}
      {!dono && f.estado !== "ativo" && f.estado_motivo ? (
        <Card className="flex flex-col gap-1">
          <span className="text-sm">Motivo</span>
          <span>{f.estado_motivo}</span>
          {f.estado_alterado_em ? <span className="text-sm">{quando(f.estado_alterado_em)}</span> : null}
        </Card>
      ) : null}
      <Card>
        <FormEditar
          d={{
            id: f.id,
            nome: f.nome,
            telefone: f.telefone ?? "",
            funcao: f.funcao ?? "",
            papel: f.papel,
            inicio: f.data_inicio,
            turno: f.turno,
            email: ctx.email,
            salario: {
              valor: s ? String(s.salario_base) : "",
              periodo: s?.periodo ?? "mensal",
              usado: s?.periodo_usado ?? "mensal",
              dias: s?.dias_semana ?? 5,
            },
          }}
        />
      </Card>
      {!erroTurnos && f.estado !== "desligado" ? (
        <Card>
          <form action={atribuirTurno} className="flex flex-col gap-4">
            <input type="hidden" name="funcionario" value={f.id} />
            <h2 className="font-semibold">Turno de entrada</h2>
            <div className="flex flex-col gap-1">
              <label htmlFor="turno_id" className="text-sm text-carvao">
                Turno em que marca a entrada
              </label>
              <select id="turno_id" name="turno_id" defaultValue={turnoId ?? ""} className="h-12 w-full rounded-xl border border-cinza bg-bege px-4 text-base text-carvao outline-none focus:border-verde">
                <option value="">Sem turno</option>
                {turnos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome} ({hm(t.hora_inicio)} às {hm(t.hora_fim)}){t.ativo ? "" : " - desativado"}
                  </option>
                ))}
              </select>
            </div>
            {turnos.length === 0 ? <p className="text-sm">Ainda não há turnos. Cria um em Turnos, nas Definições.</p> : null}
            <BotaoSubmit variante="secundario">Guardar turno</BotaoSubmit>
          </form>
        </Card>
      ) : null}
      {!dono && f.estado !== "desligado" ? (
        <Card secundario>
          <AcoesEstado id={f.id} estado={f.estado} />
        </Card>
      ) : null}
    </main>
  );
}
