import Link from "next/link";
import { UserCheck, UserX } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FormNovo } from "./form-novo";
import { alterarEstadoFuncionario } from "./actions";

const PAPEL: Record<string, string> = { dono: "Dono", caixa: "Caixa", armazem: "Armazém" };
const ESTADO: Record<string, string> = { ativo: "Ativo", suspenso: "Suspenso", desligado: "Desligado" };

type Linha = { id: string; nome: string; papel: string; estado: string; funcao: string | null };

export default async function Utilizadores() {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("funcionarios")
    .select("id, nome, papel, estado, funcao")
    .eq("loja_id", ctx.lojaId)
    .order("criado_em");
  if (error) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <h1 className="text-xl font-semibold">Utilizadores</h1>
        <Card>Não foi possível carregar a equipa.</Card>
      </main>
    );
  }
  const equipa = (data ?? []) as unknown as Linha[];
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Utilizadores</h1>
      {equipa.length === 0 ? <Card>Ainda não há funcionários.</Card> : null}
      {equipa.map((f) => (
        <Card key={f.id} className="flex items-center justify-between gap-3">
          <Link href={`/definicoes/utilizadores/${f.id}`} className="flex min-w-0 flex-col gap-1">
            <span className="truncate">{f.nome}</span>
            <span className="flex gap-2">
              <Badge className="w-fit">{PAPEL[f.papel] ?? f.papel}</Badge>
              <Badge className="w-fit">{ESTADO[f.estado] ?? f.estado}</Badge>
            </span>
          </Link>
          {f.papel !== "dono" && f.estado !== "desligado" ? (
            <form action={alterarEstadoFuncionario.bind(null, f.id, f.estado === "ativo" ? "suspenso" : "ativo")}>
              <button type="submit" aria-label={f.estado === "ativo" ? "Suspender" : "Reativar"} className="p-2">
                {f.estado === "ativo" ? <UserX size={22} strokeWidth={1.8} /> : <UserCheck size={22} strokeWidth={1.8} />}
              </button>
            </form>
          ) : null}
        </Card>
      ))}
      <Card secundario>
        <FormNovo />
      </Card>
    </main>
  );
}
