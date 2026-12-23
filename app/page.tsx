import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { BotaoNovaVenda } from "@/components/ui/botao-nova-venda";
import { Esqueleto } from "@/components/ui/esqueleto";
import { VerMais } from "@/components/ui/ver-mais";
import { exigirContexto } from "@/lib/sessao";
import { createClient } from "@/lib/supabase/server";
import { formatarKz } from "@/lib/format";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { maisUrgentes } from "@/features/relatorios/apresentacao";
import { BarraLucro, SinalLucro } from "@/features/relatorios/cartao-lucro";
import { ErroConsulta } from "@/features/relatorios/erro-consulta";
import { TopProdutos } from "@/features/relatorios/top-produtos";
import { lerAlertas, lerExtra, lerMes, lerResumo, lerTopProdutos } from "@/features/relatorios/dados";

export const dynamic = "force-dynamic";

// O funcionario com turno ativo e sem entrada marcada passa primeiro pelo ecra de entrada; «Agora não» adia por 2 horas.
async function entradaPendente(lojaId: string): Promise<boolean> {
  if ((await cookies()).get("entrada_adiada")) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("meu_turno", { p_loja: lojaId });
  if (error) return false;
  const turno = ((data ?? []) as { entrada_marcada: boolean }[])[0];
  return Boolean(turno) && !turno.entrada_marcada;
}

function EsqueletoInicio() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="A carregar">
      <Esqueleto className="h-28" />
      <div className="grid grid-cols-2 gap-3">
        <Esqueleto className="h-20" />
        <Esqueleto className="h-20" />
      </div>
      <Esqueleto className="h-12" />
    </div>
  );
}

async function ConteudoInicio({ lojaId, ehDono }: { lojaId: string; ehDono: boolean }) {
  const dados = await Promise.all([
    lerResumo(lojaId),
    lerAlertas(lojaId),
    ehDono ? lerMes(lojaId) : Promise.resolve(null),
    ehDono ? lerTopProdutos(lojaId, 3) : Promise.resolve([]),
    lerExtra(lojaId),
  ]).catch(() => null);

  if (!dados) return <ErroConsulta />;
  const [resumo, alertas, mes, top, extra] = dados;

  return (
    <div className="space-y-4">
      {ehDono && (resumo.vendasSemCusto ?? 0) > 0 && (
        <Card>
          <p className="flex items-center gap-2 text-sm text-carvao">
            <Info size={16} strokeWidth={1.8} aria-hidden className="shrink-0" />
            Aviso: existem vendas sem custo, fora do lucro
          </p>
        </Card>
      )}
      <section aria-labelledby="hoje" className="space-y-3">
        <h2 id="hoje" className="text-sm font-semibold text-carvao">Hoje</h2>
        {resumo.lucroHoje !== null && (
          <Card className="relative overflow-hidden text-center">
            <BarraLucro lucro={resumo.lucroHoje} />
            <p className="text-sm text-carvao">Lucro de Hoje</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums text-carvao">{formatarKz(resumo.lucroHoje)}</p>
            <SinalLucro lucro={resumo.lucroHoje} className="mt-1 justify-center" />
          </Card>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <p className="text-sm text-carvao">Vendas de Hoje</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-carvao">{formatarKz(resumo.vendasHoje)}</p>
          </Card>
          <Card>
            <p className="text-sm text-carvao">Caixa</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-carvao">{formatarKz(resumo.caixa)}</p>
          </Card>
        </div>
      </section>

      <VerMais>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Caixa e Clientes</h2>
          <dl className="mt-2 space-y-2 text-sm text-carvao">
            <div className="flex items-center justify-between"><dt>Caixa de hoje</dt><dd><Badge>{extra.caixaFechado ? "Fechado" : "Aberto"}</Badge></dd></div>
            <div className="flex justify-between"><dt>Pagamentos de Clientes</dt><dd className="tabular-nums">{formatarKz(extra.pagamentosClientesHoje)}</dd></div>
            <div className="flex justify-between"><dt>Total a receber</dt><dd className="tabular-nums">{formatarKz(extra.totalAReceber)}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Alertas</h2>
          <div className="mt-2">
            <AlertasLista alertas={maisUrgentes(alertas, 2)} compacto ligar={ehDono} />
          </div>
        </Card>
        {ehDono && mes && (
          <Card className="relative overflow-hidden">
            <BarraLucro lucro={mes.lucro} />
            <h2 className="text-sm font-semibold text-carvao">Visão do Mês</h2>
            <dl className="mt-2 space-y-2 text-sm text-carvao">
              <div className="flex justify-between"><dt>Vendas</dt><dd className="tabular-nums">{formatarKz(mes.vendas)}</dd></div>
              <div className="flex justify-between"><dt>Lucro</dt><dd className="font-semibold tabular-nums">{formatarKz(mes.lucro)}</dd></div>
              <div className="flex justify-between"><dt>Despesas</dt><dd className="tabular-nums">{formatarKz(mes.despesas)}</dd></div>
            </dl>
            <SinalLucro lucro={mes.lucro} className="mt-2" />
          </Card>
        )}
        {ehDono && (
          <Card>
            <h2 className="mb-2 text-sm font-semibold text-carvao">Top Produtos por Lucro</h2>
            <TopProdutos top={top} />
          </Card>
        )}
        {ehDono && (
          <Link href="/relatorios" className="flex min-h-12 items-center justify-center rounded-2xl border border-cinza text-sm font-medium text-carvao">
            Abrir Relatórios
          </Link>
        )}
      </VerMais>
    </div>
  );
}

export default async function Inicio() {
  const ctx = await exigirContexto();

  if (ctx.papel !== "dono" && (await entradaPendente(ctx.lojaId))) redirect("/entrada");

  if (ctx.papel === "armazem") {
    const alertas = await lerAlertas(ctx.lojaId).catch(() => null);
    return (
      <main className="mx-auto max-w-md p-4 pb-28 md:max-w-3xl">
        <h1 className="text-lg font-semibold text-carvao">Alertas</h1>
        <Card className="mt-2">{alertas ? <AlertasLista alertas={alertas} ligar /> : <ErroConsulta />}</Card>
        <AtualizarAuto />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md p-4 pb-44 md:max-w-3xl md:pb-32">
      <Suspense fallback={<EsqueletoInicio />}>
        <ConteudoInicio lojaId={ctx.lojaId} ehDono={ctx.papel === "dono"} />
      </Suspense>
      <BotaoNovaVenda />
      <AtualizarAuto />
    </main>
  );
}
