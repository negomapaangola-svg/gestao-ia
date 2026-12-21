import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { chamarRpc } from "@/lib/funcionarios-rpc";
import { Card } from "@/components/ui/card";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Etiqueta } from "@/components/ui/etiqueta";

type Contacto = {
  id: string;
  nome: string;
  telefone: string | null;
  email: string | null;
  papel: string;
  funcao: string | null;
  turno: string;
};

const PAPEL: Record<string, string> = { dono: "Dono", caixa: "Caixa", armazem: "Armazém" };
const TURNO: Record<string, string> = { manha: "Manhã", tarde: "Tarde", dia_todo: "Dia todo" };

export default async function Equipa() {
  const ctx = await exigirContexto();
  const supabase = await createClient();
  const { data, error } = await chamarRpc(supabase, "equipa_contactos", { p_loja: ctx.lojaId });
  if (error) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <BotaoVoltar href="/definicoes" />
        <h1 className="text-xl font-semibold">Equipa</h1>
        <Card>Não foi possível carregar os contactos.</Card>
      </main>
    );
  }
  const equipa = (Array.isArray(data) ? data : []) as Contacto[];
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <BotaoVoltar href="/definicoes" />
      <h1 className="text-xl font-semibold">Equipa</h1>
      {equipa.length === 0 ? <Card>Ainda não há contactos.</Card> : null}
      {equipa.map((c) => (
        <Card key={c.id} className="flex flex-col gap-2">
          <span className="flex items-center justify-between gap-3">
            <span className="truncate font-semibold">{c.nome}</span>
            <Etiqueta tom={c.papel === "dono" ? "dono" : "neutro"}>{PAPEL[c.papel] ?? c.papel}</Etiqueta>
          </span>
          {c.funcao ? <span className="text-sm">Função: {c.funcao}</span> : null}
          <span className="text-sm">Horário: {TURNO[c.turno] ?? c.turno}</span>
          {c.telefone ? <a href={`tel:${c.telefone}`}>{c.telefone}</a> : null}
          {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : null}
        </Card>
      ))}
    </main>
  );
}
