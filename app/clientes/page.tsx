import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import ClientesCliente, { type ClienteLinha, type FiadoLinha } from "@/features/fiados/clientes-cliente";

export const dynamic = "force-dynamic";

type FiadoRow = { cliente_id: string; nome: string; telefone: string | null; deve: number; pago: number; falta: number; dias_atraso: number };
type UltimoRow = { cliente_id: string; ultimo: string };

export default async function PaginaClientes() {
  const ctx = await exigirContexto(["dono", "caixa"]);
  const supabase = await createClient();
  const [cli, fiado, total, ultimo] = await Promise.all([
    supabase.from("clientes").select("id, nome, telefone").eq("loja_id", ctx.lojaId).order("nome"),
    supabase.rpc("fiado_clientes", { p_loja: ctx.lojaId }),
    supabase.rpc("total_a_receber", { p_loja: ctx.lojaId }),
    supabase.rpc("ultimo_pagamento_fiado", { p_loja: ctx.lojaId }),
  ]);
  // undefined = não foi possível consultar (mostra "—"); null = sem pagamentos.
  const ultimos = ultimo.error ? null : new Map(((ultimo.data ?? []) as UltimoRow[]).map((u) => [u.cliente_id, u.ultimo]));
  const linhasFiado: FiadoLinha[] = ((fiado.data ?? []) as FiadoRow[]).map((f) => ({
    id: f.cliente_id,
    nome: f.nome,
    telefone: f.telefone,
    deveCent: Math.round(Number(f.deve) * 100),
    pagoCent: Math.round(Number(f.pago) * 100),
    faltaCent: Math.round(Number(f.falta) * 100),
    dias: Number(f.dias_atraso),
    ultimo: ultimos ? (ultimos.get(f.cliente_id) ?? null) : undefined,
  }));
  const falta = new Map(linhasFiado.map((f) => [f.id, f.faltaCent]));
  const clientes: ClienteLinha[] = ((cli.data ?? []) as { id: string; nome: string; telefone: string | null }[]).map((c) => ({
    ...c,
    faltaCent: falta.get(c.id) ?? 0,
  }));
  return (
    <ClientesCliente
      lojaId={ctx.lojaId}
      clientes={clientes}
      fiado={linhasFiado}
      totalCent={Math.round(Number(total.data ?? 0) * 100)}
      clientesErro={!!cli.error}
      fiadoErro={!!fiado.error}
      totalErro={!!total.error}
    />
  );
}
