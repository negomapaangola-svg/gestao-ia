import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { alterarEstadoFuncionario } from "../actions";
import { FormEditar } from "./form-editar";

type Linha = {
  id: string;
  nome: string;
  telefone: string | null;
  funcao: string | null;
  papel: string;
  data_inicio: string;
  turno: string;
  estado: string;
  funcionarios_salario: { salario_base: number | string } | { salario_base: number | string }[] | null;
};

const ESTADO: Record<string, string> = { ativo: "Ativo", suspenso: "Suspenso", desligado: "Desligado" };

export default async function Funcionario({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("funcionarios")
    .select("id, nome, telefone, funcao, papel, data_inicio, turno, estado, funcionarios_salario(salario_base)")
    .eq("id", id)
    .eq("loja_id", ctx.lojaId)
    .maybeSingle();
  if (!data) notFound();
  const f = data as unknown as Linha;
  const s = Array.isArray(f.funcionarios_salario) ? f.funcionarios_salario[0] : f.funcionarios_salario;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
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
            salario: s ? String(s.salario_base) : "",
          }}
        />
      </Card>
      {f.papel !== "dono" && f.estado !== "desligado" ? (
        <Card secundario className="flex flex-col gap-3">
          <form action={alterarEstadoFuncionario.bind(null, f.id, f.estado === "ativo" ? "suspenso" : "ativo")}>
            <button type="submit" className="h-12 w-full rounded-xl border border-cinza">
              {f.estado === "ativo" ? "Suspender" : "Reativar"}
            </button>
          </form>
          <form action={alterarEstadoFuncionario.bind(null, f.id, "desligado")}>
            <button type="submit" className="h-12 w-full rounded-xl border border-cinza">
              Desligar
            </button>
          </form>
        </Card>
      ) : null}
    </main>
  );
}
