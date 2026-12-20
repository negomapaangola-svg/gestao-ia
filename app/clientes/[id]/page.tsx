import { notFound } from "next/navigation";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import DetalheCliente, { type Movimento } from "@/features/fiados/detalhe-cliente";

export const dynamic = "force-dynamic";

type Saldo = { deve: number; pago: number; falta: number };
type Hist = { tipo: string; data: string; valor: number; metodo: string };

export default async function PaginaDetalheCliente({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await exigirContexto(["dono", "caixa"]);
  const supabase = await createClient();
  const [cli, saldo, hist] = await Promise.all([
    supabase.from("clientes").select("id, nome, telefone").eq("id", id).eq("loja_id", ctx.lojaId).maybeSingle(),
    supabase.rpc("saldo_fiado_cliente", { p_loja: ctx.lojaId, p_cliente: id }),
    supabase.rpc("historico_cliente", { p_loja: ctx.lojaId, p_cliente: id }),
  ]);
  if (!cli.data) notFound();
  const s = ((saldo.data ?? []) as Saldo[])[0] ?? { deve: 0, pago: 0, falta: 0 };
  const historico: Movimento[] = ((hist.data ?? []) as Hist[]).map((h) => ({
    tipo: h.tipo === "compra" ? "compra" : "pagamento",
    data: h.data,
    valorCent: Math.round(Number(h.valor) * 100),
    metodo: h.metodo,
  }));
  return (
    <DetalheCliente
      cliente={cli.data as { id: string; nome: string; telefone: string | null }}
      deveCent={Math.round(Number(s.deve) * 100)}
      pagoCent={Math.round(Number(s.pago) * 100)}
      faltaCent={Math.round(Number(s.falta) * 100)}
      historico={historico}
      saldoErro={!!saldo.error}
      historicoErro={!!hist.error}
    />
  );
}
