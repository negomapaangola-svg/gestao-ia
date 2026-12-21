import { exigirContexto } from "@/lib/sessao";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { FormNovo } from "../form-novo";

export default async function NovoFuncionario() {
  await exigirContexto(["dono"]);
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes/utilizadores" />
      <h1 className="text-xl font-semibold">Novo funcionário</h1>
      <Card>
        <FormNovo />
      </Card>
    </main>
  );
}
