import { Trash2 } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FormNovo } from "./form-novo";
import { removerUtilizador } from "./actions";

const ROTULO: Record<string, string> = { dono: "Dono", caixa: "Caixa", armazem: "Armazém" };

export default async function Utilizadores() {
  const ctx = await exigirContexto(["dono"]);
  const supabase = await createClient();
  const { data } = await supabase.from("membros").select("user_id, papel").eq("loja_id", ctx.lojaId);
  const admin = createAdminClient();
  const membros = await Promise.all(
    (data ?? []).map(async (m: { user_id: string; papel: string }) => {
      const { data: u } = await admin.auth.admin.getUserById(m.user_id);
      return { ...m, email: u.user?.email ?? "" };
    }),
  );
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Utilizadores</h1>
      {membros.map((m) => (
        <Card key={m.user_id} className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="truncate">{m.email}</span>
            <Badge className="w-fit">{ROTULO[m.papel]}</Badge>
          </div>
          {m.papel !== "dono" ? (
            <form action={removerUtilizador.bind(null, m.user_id)}>
              <button type="submit" aria-label="Remover" className="p-2 text-vermelho">
                <Trash2 size={22} strokeWidth={1.8} />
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
