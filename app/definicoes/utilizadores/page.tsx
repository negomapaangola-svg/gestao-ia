import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Lista, type Funcionario } from "./lista";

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
  return <Lista equipa={(data ?? []) as unknown as Funcionario[]} />;
}
