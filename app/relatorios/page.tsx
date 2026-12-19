import { Suspense } from "react";
import { Badge, Card } from "@/components/ui";
import { Esqueleto } from "@/components/ui/esqueleto";
import { VerMais } from "@/components/ui/ver-mais";
import { exigirContexto } from "@/lib/sessao";
import { formatarKz } from "@/lib/format";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { maisUrgentes } from "@/features/relatorios/apresentacao";
import { GraficoDespesas, GraficoVendasLucro } from "@/features/relatorios/graficos";
import { PeriodoVisao } from "@/features/relatorios/periodo";
import { TopProdutos } from "@/features/relatorios/top-produtos";
import { lerAlertas, lerExtra, lerMes, lerSemanas, lerSemCusto, lerTopProdutos } from "@/features/relatorios/dados";

export const dynamic = "force-dynamic";

function EsqueletoRelatorios() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="A carregar">
      <Esqueleto className="h-12" />
      <Esqueleto className="h-32" />
      <Esqueleto className="h-48" />
      <Esqueleto className="h-48" />
    </div>
  );
}

function SemSemanas() {
  return <p className="text-sm text-carvao">Dados semanais ainda não disponíveis.</p>;
}

async function ConteudoRelatorios({ lojaId }: { lojaId: string }) {
  const [mes, top, alertas, semCusto, extra, semanas] = await Promise.all([
    lerMes(lojaId),
    lerTopProdutos(lojaId, 3),
    lerAlertas(lojaId),
    lerSemCusto(lojaId),
    lerExtra(lojaId),
    lerSemanas(lojaId),
  ]);

  const dia = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Luanda", day: "numeric" }).format(new Date()));
  const atual = semanas ? semanas[Math.min(Math.ceil(dia / 7), 4) - 1] ?? null : null;

  return (
    <div className="space-y-4">
      {(semCusto.length > 0 || mes.vendasSemCusto > 0) && (
        <Card className="border-vermelho">
          <p className="text-sm text-carvao">Aviso: existem vendas sem custo, fora do lucro</p>
        </Card>
      )}

      <PeriodoVisao
        mes={{ vendas: mes.vendas, lucro: mes.lucro, despesas: mes.despesas }}
        semana={atual ? { vendas: atual.vendas, lucro: atual.lucro, despesas: atual.despesas } : null}
      />

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-carvao">Vendas vs Lucro</h2>
        {semanas ? <GraficoVendasLucro semanas={semanas} /> : <SemSemanas />}
      </Card>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-carvao">Despesas</h2>
        {semanas ? <GraficoDespesas semanas={semanas} /> : <SemSemanas />}
      </Card>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-carvao">Top Produtos por Lucro</h2>
        <TopProdutos top={top} />
      </Card>

      <VerMais>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Caixa e Clientes</h2>
          <dl className="mt-2 space-y-2 text-sm text-carvao">
            <div className="flex justify-between"><dt>Pagamentos de Clientes</dt><dd className="tabular-nums">{formatarKz(extra.pagamentosClientesMes ?? extra.pagamentosClientesHoje)}</dd></div>
            <div className="flex justify-between"><dt>Total a receber</dt><dd className="tabular-nums">{formatarKz(extra.totalAReceber)}</dd></div>
          </dl>
        </Card>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Alertas</h2>
          <div className="mt-2">
            <AlertasLista alertas={maisUrgentes(alertas, 3)} compacto />
          </div>
        </Card>
      </VerMais>
    </div>
  );
}

export default async function Relatorios() {
  const ctx = await exigirContexto(["dono"]);
  return (
    <main className="mx-auto max-w-md space-y-4 p-4 pb-28 md:max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-carvao">Relatórios</h1>
        <Badge>Só Dono</Badge>
      </div>
      <Suspense fallback={<EsqueletoRelatorios />}>
        <ConteudoRelatorios lojaId={ctx.lojaId} />
      </Suspense>
      <AtualizarAuto />
    </main>
  );
}
