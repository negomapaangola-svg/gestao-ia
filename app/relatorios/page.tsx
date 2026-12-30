import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Info } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { Esqueleto } from "@/components/ui/esqueleto";
import { VerMais } from "@/components/ui/ver-mais";
import { exigirContexto } from "@/lib/sessao";
import { formatarKz } from "@/lib/format";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { maisUrgentes } from "@/features/relatorios/apresentacao";
import { ErroConsulta } from "@/features/relatorios/erro-consulta";
import { PeriodoVisao } from "@/features/relatorios/periodo";
import { Reposicao } from "@/features/relatorios/reposicao";
import { TopProdutos } from "@/features/relatorios/top-produtos";
import { lerAlertas, lerDia, lerExtra, lerMes, lerSemanas, lerSemCusto, lerSerie, lerTopProdutos } from "@/features/relatorios/dados";
import type { Ponto } from "@/features/relatorios/dados";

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

// Uma consulta que falha nao deve derrubar o ecra: devolve null e cada bloco mostra o seu erro.
async function tentar<T>(consulta: Promise<T>): Promise<T | null> {
  try {
    return await consulta;
  } catch {
    return null;
  }
}

async function ConteudoRelatorios({ lojaId }: { lojaId: string }) {
  const [mes, top, alertas, semCusto, extra, semanas, dia, serieDia, serieSemana, serieMes] = await Promise.all([
    tentar(lerMes(lojaId)),
    tentar(lerTopProdutos(lojaId, 3)),
    tentar(lerAlertas(lojaId)),
    tentar(lerSemCusto(lojaId)),
    tentar(lerExtra(lojaId)),
    lerSemanas(lojaId),
    lerDia(lojaId),
    lerSerie(lojaId, "dia"),
    lerSerie(lojaId, "semana"),
    lerSerie(lojaId, "mes"),
  ]);

  const hoje = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Luanda", day: "numeric" }).format(new Date()));
  const atual = semanas ? semanas[Math.min(Math.ceil(hoje / 7), 4) - 1] ?? null : null;

  // Sem relatorio_serie, o Mes continua a usar as semanas ja disponiveis.
  const mesPorSemanas: Ponto[] | null = semanas
    ? semanas.map((s) => ({ rotulo: `Sem${s.semana}`, titulo: `Sem${s.semana}`, vendas: s.vendas, lucro: s.lucro, despesas: s.despesas }))
    : null;

  const temVendasSemCusto = (semCusto !== null && semCusto.length > 0) || (mes !== null && mes.vendasSemCusto > 0);

  return (
    <div className="space-y-4">
      {semCusto === null && (
        <Card>
          <p className="flex items-center gap-2 text-sm text-carvao">
            <Info size={16} strokeWidth={1.8} aria-hidden className="shrink-0" />
            Não foi possível verificar vendas sem custo
          </p>
        </Card>
      )}
      {semCusto !== null && temVendasSemCusto && (
        <Card>
          <p className="flex items-center gap-2 text-sm text-carvao">
            <Info size={16} strokeWidth={1.8} aria-hidden className="shrink-0" />
            Aviso: existem vendas sem custo, fora do lucro
          </p>
        </Card>
      )}

      {mes ? (
        <PeriodoVisao
          dia={dia}
          semana={atual ? { vendas: atual.vendas, lucro: atual.lucro, despesas: atual.despesas } : null}
          mes={{ vendas: mes.vendas, lucro: mes.lucro, despesas: mes.despesas }}
          series={{ dia: serieDia, semana: serieSemana, mes: serieMes ?? mesPorSemanas }}
        />
      ) : (
        <ErroConsulta />
      )}

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-carvao">Top Produtos por Lucro</h2>
        {top ? <TopProdutos top={top} /> : <ErroConsulta />}
      </Card>

      <Reposicao lojaId={lojaId} />

      <VerMais>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Caixa e Clientes</h2>
          {extra ? (
            <dl className="mt-2 space-y-2 text-sm text-carvao">
              <div className="flex justify-between"><dt>{extra.pagamentosClientesMes === null ? "Pagamentos de Clientes hoje" : "Pagamentos de Clientes"}</dt><dd className="tabular-nums">{formatarKz(extra.pagamentosClientesMes ?? extra.pagamentosClientesHoje)}</dd></div>
              <div className="flex justify-between"><dt>Total a receber</dt><dd className="tabular-nums">{formatarKz(extra.totalAReceber)}</dd></div>
            </dl>
          ) : (
            <div className="mt-2"><ErroConsulta /></div>
          )}
        </Card>
        <Card>
          <h2 className="text-sm font-semibold text-carvao">Alertas</h2>
          <div className="mt-2">
            {alertas ? <AlertasLista alertas={maisUrgentes(alertas, 3)} compacto ligar /> : <ErroConsulta />}
          </div>
          {alertas && alertas.length > 3 && (
            <Link href="/alertas" className="flex min-h-12 items-center justify-between gap-3 border-t border-cinza py-2 text-sm font-semibold text-carvao">
              <span>Ver todos ({alertas.length})</span>
              <ChevronRight size={18} strokeWidth={1.8} aria-hidden />
            </Link>
          )}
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
