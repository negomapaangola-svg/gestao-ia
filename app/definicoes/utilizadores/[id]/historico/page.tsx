import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Historico } from "../historico";

export default async function HistoricoFuncionario({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase.from("funcionarios").select("id, nome").eq("id", id).eq("loja_id", ctx.lojaId).maybeSingle();
  if (!data) notFound();
  const f = data as unknown as { id: string; nome: string };
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href={`/definicoes/utilizadores/${f.id}`} />
      <h1 className="text-xl font-semibold">{f.nome}</h1>
      <Historico lojaId={ctx.lojaId} funcionarioId={f.id} />
    </main>
  );
}
