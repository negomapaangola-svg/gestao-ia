import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { alterarEstadoFuncionario } from "../actions";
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
  funcionarios_salario: Salario | Salario[] | null;
};

const ESTADO: Record<string, string> = { ativo: "Ativo", suspenso: "Suspenso", desligado: "Desligado" };

export default async function Funcionario({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("funcionarios")
    .select("id, nome, telefone, funcao, papel, data_inicio, turno, estado, funcionarios_salario(salario_base, periodo, periodo_usado, dias_semana)")
    .eq("id", id)
    .eq("loja_id", ctx.lojaId)
    .maybeSingle();
  if (!data) notFound();
  const f = data as unknown as Linha;
  const s = Array.isArray(f.funcionarios_salario) ? f.funcionarios_salario[0] : f.funcionarios_salario;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes/utilizadores" />
      <h1 className="text-xl font-semibold">{f.nome}</h1>
      <Badge className="w-fit">{ESTADO[f.estado] ?? f.estado}</Badge>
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
            salario: {
              valor: s ? String(s.salario_base) : "",
              periodo: s?.periodo ?? "mensal",
              usado: s?.periodo_usado ?? "mensal",
              dias: s?.dias_semana ?? 5,
            },
          }}
        />
      </Card>
      {f.papel !== "dono" && f.estado !== "desligado" ? (
        <Card secundario className="flex flex-col gap-3">
          {f.estado === "ativo" ? (
            <form action={alterarEstadoFuncionario.bind(null, f.id, "suspenso")}>
              <button type="submit" className="h-12 w-full rounded-xl bg-[#D4A017] text-base font-semibold text-carvao">
                Suspender
              </button>
            </form>
          ) : (
            <form action={alterarEstadoFuncionario.bind(null, f.id, "ativo")}>
              <button type="submit" className="h-12 w-full rounded-xl border border-verde text-base font-semibold">
                Reativar
              </button>
            </form>
          )}
          <form action={alterarEstadoFuncionario.bind(null, f.id, "desligado")}>
            <button type="submit" className="h-12 w-full rounded-xl bg-vermelho text-base font-semibold text-branco">
              Desligar
            </button>
          </form>
          <span className="text-sm">Desligar é definitivo: o funcionário não volta a entrar.</span>
        </Card>
      ) : null}
    </main>
  );
}
