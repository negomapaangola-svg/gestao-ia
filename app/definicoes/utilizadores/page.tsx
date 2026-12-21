import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BotaoVoltar } from "@/components/ui/botao-voltar";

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
        <BotaoVoltar href="/definicoes" />
        <h1 className="text-xl font-semibold">Utilizadores</h1>
        <Card>Não foi possível carregar a equipa.</Card>
      </main>
    );
  }
  const equipa = (data ?? []) as unknown as Linha[];
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes" />
      <h1 className="text-xl font-semibold">Utilizadores</h1>
      {equipa.length === 0 ? <Card>Ainda não há funcionários.</Card> : null}
      {equipa.map((f) => (
        <Card key={f.id} className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate">{f.nome}</span>
            <span className="flex gap-2">
              <Badge className="w-fit">{PAPEL[f.papel] ?? f.papel}</Badge>
              <Badge className="w-fit">{ESTADO[f.estado] ?? f.estado}</Badge>
            </span>
          </div>
          <Link href={`/definicoes/utilizadores/${f.id}`} className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-verde px-4 text-base">
            <Pencil size={18} strokeWidth={1.8} aria-hidden />
            Editar
          </Link>
        </Card>
      ))}
      <Link href="/definicoes/utilizadores/novo" className="sticky bottom-4 flex h-14 items-center justify-center gap-2 rounded-xl bg-verde text-base font-semibold text-branco">
        <Plus size={22} strokeWidth={2} aria-hidden />
        Adicionar funcionário
      </Link>
    </main>
  );
}
