import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { chamarRpc } from "@/lib/funcionarios-rpc";
import { sair } from "@/app/(auth)/actions";
import { Card } from "@/components/ui/card";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { Etiqueta, tomEstado } from "@/components/ui/etiqueta";

type Dados = {
  estado: string;
  motivo: string | null;
  desde: string | null;
  dono_nome: string | null;
  dono_telefone: string | null;
  dono_email: string | null;
};

function quando(iso: string): string {
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeStyle: "medium", timeZone: "Africa/Luanda" }).format(new Date(iso));
}

export default async function AcessoSuspenso() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await chamarRpc(supabase, "dados_acesso_bloqueado");
  const d = Array.isArray(data) ? (data[0] as Dados | undefined) : undefined;
  if (!d) redirect("/");
  const bloqueado = d.estado === "desligado";
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">{bloqueado ? "Acesso bloqueado" : "Acesso suspenso"}</h1>
      <Etiqueta tom={tomEstado(d.estado)}>{bloqueado ? "Bloqueado" : "Suspenso"}</Etiqueta>
      <Card className="flex flex-col gap-1">
        <span className="text-sm">Motivo</span>
        <span>{d.motivo ?? "Sem motivo registado."}</span>
      </Card>
      <Card className="flex flex-col gap-1">
        <span className="text-sm">Data e hora</span>
        <span>{d.desde ? quando(d.desde) : "Sem data registada."}</span>
      </Card>
      <Card className="flex flex-col gap-1">
        <span className="text-sm">Fala com o Dono</span>
        <span>{d.dono_nome ?? "Dono da loja"}</span>
        {d.dono_telefone ? <a href={`tel:${d.dono_telefone}`}>{d.dono_telefone}</a> : null}
        {d.dono_email ? <a href={`mailto:${d.dono_email}`}>{d.dono_email}</a> : null}
      </Card>
      <form action={sair}>
        <BotaoSubmit>Sair</BotaoSubmit>
      </form>
    </main>
  );
}
