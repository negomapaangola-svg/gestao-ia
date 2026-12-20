import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoSubmit } from "@/components/ui/botao-submit";

async function sair() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export default function AcessoSuspenso() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Acesso suspenso</h1>
      <Card>Fala com o Dono da loja para voltares a entrar.</Card>
      <form action={sair}>
        <BotaoSubmit>Sair</BotaoSubmit>
      </form>
    </main>
  );
}
