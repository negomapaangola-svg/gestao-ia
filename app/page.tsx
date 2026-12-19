import Link from "next/link";
import { TrendingDown } from "lucide-react";
import { Card } from "@/components/ui";
import { BotaoNovaVenda } from "@/components/ui/botao-nova-venda";
import { exigirContexto } from "@/lib/sessao";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { classeLucro } from "@/features/relatorios/apresentacao";
import { lerAlertas, lerExtra, lerMes, lerResumo, lerTopProdutos } from "@/features/relatorios/dados";

export const dynamic = "force-dynamic";

function Legenda() {
  return (
    <p className="mt-1 flex items-center gap-1 text-sm font-medium text-vermelho">
      <TrendingDown size={16} strokeWidth={1.8} aria-hidden />
      Prejuízo
    </p>
  );
}

function Numero({ titulo, texto, classe, prejuizo }: { titulo: string; texto: string; classe?: string; prejuizo?: boolean }) {
  return (
    <Card>
      <p className="text-sm text-carvao">{titulo}</p>
      <p className={cn("mt-1 text-3xl font-semibold tabular-nums", classe ?? "text-carvao")}>{texto}</p>
      {prejuizo ? <Legenda /> : null}
    </Card>
  );
}

export default async function Inicio() {
  const ctx = await exigirContexto();
  const ehDono = ctx.papel === "dono";

  if (ctx.papel === "armazem") {
    const alertas = await lerAlertas(ctx.lojaId);
    return (
      <main className="mx-auto max-w-md p-4 pb-28 md:max-w-3xl">
        <p className="text-sm text-carvao">{ctx.lojaNome}</p>
        <h1 className="mt-4 text-lg font-semibold text-carvao">Alertas</h1>
        <Card className="mt-2">
          <AlertasLista alertas={alertas} />
        </Card>
        <AtualizarAuto />
      </main>
    );
  }

  const [resumo, alertas, mes, top, extra] = await Promise.all([
    lerResumo(ctx.lojaId),
    lerAlertas(ctx.lojaId),
    ehDono ? lerMes(ctx.lojaId) : Promise.resolve(null),
    ehDono ? lerTopProdutos(ctx.lojaId, 3) : Promise.resolve([]),
    lerExtra(ctx.lojaId),
  ]);

  return (
    <main className="mx-auto max-w-md p-4 pb-44 md:max-w-3xl md:pb-32">
      <p className="text-sm text-carvao">{ctx.lojaNome}</p>
      <section className="mt-4 grid gap-3 md:grid-cols-3">
        <Numero titulo="Vendas de Hoje" texto={formatarKz(resumo.vendasHoje)} />
        {resumo.lucroHoje !== null && (
          <Numero titulo="Lucro de Hoje" texto={formatarKz(resumo.lucroHoje)} classe={classeLucro(resumo.lucroHoje)} prejuizo={resumo.lucroHoje < 0} />
        )}
        <Numero titulo="Caixa" texto={formatarKz(resumo.caixa)} />
      </section>

      <details className="mt-6">
        <summary className="cursor-pointer text-base font-medium text-carvao">Ver mais</summary>
        <div className="mt-3 space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
          <Card>
            <h2 className="text-sm font-semibold text-carvao">Caixa e Clientes</h2>
            <dl className="mt-2 space-y-1 text-sm text-carvao">
              <div className="flex justify-between"><dt>Caixa de hoje</dt><dd className="font-semibold">{extra.caixaFechado ? "Fechado" : "Aberto"}</dd></div>
              <div className="flex justify-between"><dt>Pagamentos de Clientes</dt><dd className="tabular-nums">{formatarKz(extra.pagamentosClientesHoje)}</dd></div>
              <div className="flex justify-between"><dt>Total a receber</dt><dd className="tabular-nums">{formatarKz(extra.totalAReceber)}</dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="text-sm font-semibold text-carvao">Alertas</h2>
            <div className="mt-2">
              <AlertasLista alertas={alertas} limite={5} />
            </div>
          </Card>
          {ehDono && mes && (
            <Card>
              <h2 className="text-sm font-semibold text-carvao">Visão do Mês</h2>
              <dl className="mt-2 space-y-1 text-sm text-carvao">
                <div className="flex justify-between"><dt>Vendas</dt><dd className="tabular-nums">{formatarKz(mes.vendas)}</dd></div>
                <div className="flex justify-between"><dt>Lucro</dt><dd className={cn("tabular-nums font-semibold", classeLucro(mes.lucro))}>{formatarKz(mes.lucro)}{mes.lucro < 0 ? <span className="ml-2 text-vermelho">Prejuízo</span> : null}</dd></div>
                <div className="flex justify-between"><dt>Despesas</dt><dd className="tabular-nums">{formatarKz(mes.despesas)}</dd></div>
              </dl>
            </Card>
          )}
          {ehDono && (
            <Card>
              <h2 className="text-sm font-semibold text-carvao">Top Produtos por Lucro</h2>
              {top.length === 0 ? (
                <p className="mt-2 text-sm text-carvao">Sem vendas com custo este mês.</p>
              ) : (
                <ol className="mt-2 space-y-1 text-sm text-carvao">
                  {top.map((p) => (
                    <li key={p.produtoId} className="flex justify-between gap-2">
                      <span>{p.nome}</span>
                      <span className={cn("tabular-nums", classeLucro(p.lucro))}>{formatarKz(p.lucro)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
          {ehDono && (
            <Link href="/relatorios" className="block rounded-2xl border border-cinza p-4 text-center text-sm font-medium text-carvao md:col-span-2">
              Abrir Relatórios
            </Link>
          )}
        </div>
      </details>

      <BotaoNovaVenda />
      <AtualizarAuto />
    </main>
  );
}
