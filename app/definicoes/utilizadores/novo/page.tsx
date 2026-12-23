import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { FormNovo } from "../form-novo";
import { paraOpcoes } from "../campo-turno";

export default async function NovoFuncionario() {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase
    .from("turnos")
    .select("id, nome, hora_inicio, hora_fim, ativo")
    .eq("loja_id", ctx.lojaId)
    .eq("ativo", true)
    .order("hora_inicio");
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes/utilizadores" />
      <h1 className="text-xl font-semibold">Novo funcionário</h1>
      <Card>
        <FormNovo turnos={paraOpcoes(data ?? [])} />
      </Card>
    </main>
  );
}
