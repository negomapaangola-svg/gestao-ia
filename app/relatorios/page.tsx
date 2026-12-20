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
import { lerAlertas, lerDia, lerExtra, lerMes, lerSemanas, lerSemCusto, lerTopProdutos } from "@/features/relatorios/dados";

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

function SemSemanas({ titulo }: { titulo: string }) {
  return (
    <>
      <h2 className="mb-2 text-sm font-semibold text-carvao">{titulo}</h2>
      <p className="text-sm text-carvao">Dados semanais ainda não disponíveis.</p>
    </>
  );
}

async function ConteudoRelatorios({ lojaId }: { lojaId: string }) {
  const [mes, top, alertas, semCusto, extra, semanas, dia] = await Promise.all([
    lerMes(lojaId),
    lerTopProdutos(lojaId, 3),
    lerAlertas(lojaId),
    lerSemCusto(lojaId),
    lerExtra(lojaId),
    lerSemanas(lojaId),
    lerDia(lojaId),
  ]);

  const hoje = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Luanda", day: "numeric" }).format(new Date()));
  const atual = semanas ? semanas[Math.min(Math.ceil(hoje / 7), 4) - 1] ?? null : null;

  return (
    <div className="space-y-4">
      {(semCusto.length > 0 || mes.vendasSemCusto > 0) && (
        <Card className="border-vermelho">
          <p className="text-sm text-carvao">Aviso: existem vendas sem custo, fora do lucro</p>
        </Card>
      )}

      <PeriodoVisao
        dia={dia}
        semana={atual ? { vendas: atual.vendas, lucro: atual.lucro, despesas: atual.despesas } : null}
        mes={{ vendas: mes.vendas, lucro: mes.lucro, despesas: mes.despesas }}
      />

      <Card>{semanas ? <GraficoVendasLucro semanas={semanas} /> : <SemSemanas titulo="Vendas vs Lucro" />}</Card>

      <Card>{semanas ? <GraficoDespesas semanas={semanas} /> : <SemSemanas titulo="Despesas" />}</Card>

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
            <AlertasLista alertas={maisUrgentes(alertas, 3)} compacto ligar />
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
