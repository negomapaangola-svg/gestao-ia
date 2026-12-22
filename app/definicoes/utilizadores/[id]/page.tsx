import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Etiqueta, ROTULO_ESTADO, tomEstado } from "@/components/ui/etiqueta";
import { AcoesEstado } from "../acoes-estado";
import type { Periodo } from "../campo-salario";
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

function quando(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeStyle: "medium", timeZone: "Africa/Luanda" }).format(new Date(iso));
}

export default async function Funcionario({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
      {!dono && f.estado !== "desligado" ? (
        <Card secundario>
          <AcoesEstado id={f.id} estado={f.estado} />
        </Card>
      ) : null}
    </main>
  );
}
