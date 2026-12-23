import Link from "next/link";
import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { BotaoSubmit } from "@/components/ui/botao-submit";
import { adiarEntrada, marcarEntrada } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; erro?: string }> };

type MeuTurno = {
  turno_nome: string;
  hora_inicio: string;
  hora_fim: string;
  tolerancia_min: number;
  entrada_marcada: boolean;
};

const hm = (v: string) => String(v).slice(0, 5);
const CONTINUAR = "flex h-14 w-full items-center justify-center rounded-xl bg-verde text-base font-semibold text-branco";

export default async function Entrada({ searchParams }: Props) {
  const ctx = await exigirContexto();
  if (ctx.papel === "dono") redirect("/");
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.rpc("meu_turno", { p_loja: ctx.lojaId });
  const turno = ((data ?? []) as MeuTurno[])[0];
  const pendente = Boolean(turno) && !turno.entrada_marcada;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4 pb-48">
      <h1 className="text-xl font-semibold">Entrada</h1>
      {sp.erro ? <p className="text-sm text-vermelho">{sp.erro}</p> : null}
      {sp.ok ? <p className="text-sm text-carvao">Entrada registada.</p> : null}
      {turno ? (
        <Card className="flex flex-col gap-1">
          <span className="font-semibold">{turno.turno_nome}</span>
          <span className="text-sm">
            {hm(turno.hora_inicio)} às {hm(turno.hora_fim)}
          </span>
          {turno.hora_fim < turno.hora_inicio ? <span className="text-sm">Termina no dia seguinte.</span> : null}
          {turno.entrada_marcada ? <span className="text-sm font-semibold">Entrada já marcada neste turno.</span> : null}
        </Card>
      ) : (
        <Card>
          <span className="text-sm">Ainda não tens turno atribuído. Fala com o Dono.</span>
        </Card>
      )}
      <div className="fixed inset-x-0 bottom-16 z-30 mx-auto flex max-w-md flex-col gap-2 px-4 pb-3">
        {pendente ? (
          <>
            <form action={marcarEntrada}>
              <BotaoSubmit className="h-14 w-full">
                <LogIn size={22} /> Marcar entrada
              </BotaoSubmit>
            </form>
            <form action={adiarEntrada}>
              <BotaoSubmit variante="secundario" className="h-12 w-full">
                Agora não
              </BotaoSubmit>
            </form>
          </>
        ) : (
          <Link href="/" className={CONTINUAR}>
            Continuar
          </Link>
        )}
      </div>
    </main>
  );
}
