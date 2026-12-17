import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import ClientesCliente, { type ClienteLinha } from "@/features/vendas/clientes-cliente";
import { paraCentimos } from "@/features/vendas/calculo";

export const dynamic = "force-dynamic";

export default async function PaginaClientes() {
  const ctx = await exigirContexto(["dono", "caixa"]);
  const supabase = await createClient();
  const [cli, fiados] = await Promise.all([
    supabase.from("clientes").select("id, nome, telefone").eq("loja_id", ctx.lojaId).order("nome"),
    supabase.from("pagamentos_venda").select("valor, vendas(cliente_id)").eq("loja_id", ctx.lojaId).eq("metodo", "fiado"),
  ]);
  const deve = new Map<string, number>();
  type F = { valor: number; vendas: { cliente_id: string | null } | { cliente_id: string | null }[] | null };
  for (const f of (fiados.data ?? []) as unknown as F[]) {
    const v = Array.isArray(f.vendas) ? f.vendas[0] : f.vendas;
    if (!v?.cliente_id) continue;
    deve.set(v.cliente_id, (deve.get(v.cliente_id) ?? 0) + paraCentimos(Number(f.valor)));
  }
  const clientes: ClienteLinha[] = ((cli.data ?? []) as { id: string; nome: string; telefone: string | null }[])
    .map((c) => ({ ...c, deveCent: deve.get(c.id) ?? 0 }))
    .sort((a, b) => b.deveCent - a.deveCent || a.nome.localeCompare(b.nome));
  return <ClientesCliente lojaId={ctx.lojaId} clientes={clientes} />;
}
