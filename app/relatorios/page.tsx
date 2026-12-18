import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { exigirContexto } from "@/lib/sessao";
import { formatarKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AlertasLista } from "@/features/relatorios/alertas-lista";
import { AtualizarAuto } from "@/features/relatorios/atualizar-auto";
import { classeLucro } from "@/features/relatorios/apresentacao";
import { DIAS_PARADO } from "@/features/relatorios/config";
import { lerAlertas, lerExtra, lerMes, lerSemCusto, lerTopProdutos } from "@/features/relatorios/dados";

export const dynamic = "force-dynamic";

export default async function Relatorios() {
  const ctx = await exigirContexto(["dono"]);
  const [mes, top, alertas, semCusto, extra] = await Promise.all([
    lerMes(ctx.lojaId),
    lerTopProdutos(ctx.lojaId, 5),
    lerAlertas(ctx.lojaId),
    lerSemCusto(ctx.lojaId),
    lerExtra(ctx.lojaId),
  ]);

  return (
    <main className="mx-auto max-w-md space-y-4 p-4 pb-28 md:max-w-3xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-carvao">
        <ArrowLeft size={18} /> Início
      </Link>

      <Card>
        <h2 className="text-sm font-semibold text-carvao">Visão do Mês</h2>
        <dl className="mt-3 space-y-2 text-carvao">
          <div className="flex justify-between"><dt>Vendas</dt><dd className="font-semibold tabular-nums">{formatarKz(mes.vendas)}</dd></div>
          <div className="flex justify-between"><dt>Custo</dt><dd className="font-semibold tabular-nums">{formatarKz(mes.custo)}</dd></div>
          <div className="flex justify-between"><dt>Despesas</dt><dd className="font-semibold tabular-nums">{formatarKz(mes.despesas)}</dd></div>
          <div className="flex justify-between border-t border-cinza pt-2"><dt>Lucro</dt><dd className={cn("text-xl font-semibold tabular-nums", classeLucro(mes.lucro))}>{formatarKz(mes.lucro)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-carvao">Lucro = Venda − Custo − Despesas</p>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-carvao">Caixa e Clientes</h2>
        <dl className="mt-3 space-y-2 text-carvao">
          <div className="flex justify-between"><dt>Caixa de hoje</dt><dd className="font-semibold">{extra.caixaFechado ? "Fechado" : "Aberto"}</dd></div>
          <div className="flex justify-between"><dt>Pagamentos de Clientes (hoje)</dt><dd className="font-semibold tabular-nums">{formatarKz(extra.pagamentosClientesHoje)}</dd></div>
          {extra.pagamentosClientesMes !== null && (
            <div className="flex justify-between"><dt>Pagamentos de Clientes (mês)</dt><dd className="font-semibold tabular-nums">{formatarKz(extra.pagamentosClientesMes)}</dd></div>
          )}
          <div className="flex justify-between border-t border-cinza pt-2"><dt>Total a receber</dt><dd className="font-semibold tabular-nums">{formatarKz(extra.totalAReceber)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-carvao">Pagamentos de Clientes não contam como venda nova nem entram no lucro.</p>
      </Card>

      {(semCusto.length > 0 || mes.vendasSemCusto > 0) && (
        <Card className="border-vermelho">
          <h2 className="text-sm font-semibold text-vermelho">Sem custo não há lucro</h2>
          <p className="mt-1 text-sm text-carvao">
            Estes produtos não entram no lucro. Regista o custo em Mercadorias.
            {mes.vendasSemCusto > 0 && <> Vendas deste mês sem custo: {formatarKz(mes.vendasSemCusto)}.</>}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {semCusto.map((p) => (
              <Badge key={p.produtoId} alerta>{p.nome}</Badge>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="text-sm font-semibold text-carvao">Top Produtos por Lucro</h2>
        {top.length === 0 ? (
          <p className="mt-2 text-sm text-carvao">Sem vendas com custo este mês.</p>
        ) : (
          <ol className="mt-2 divide-y divide-cinza">
            {top.map((p) => (
              <li key={p.produtoId} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="text-sm font-medium text-carvao">{p.nome}</p>
                  <p className="text-xs text-carvao">Vendas {formatarKz(p.vendas)}</p>
                </div>
                <span className={cn("font-semibold tabular-nums", classeLucro(p.lucro))}>{formatarKz(p.lucro)}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-carvao">Alertas</h2>
        <p className="mt-1 text-xs text-carvao">Produto parado: sem vendas há {DIAS_PARADO} dias ou mais.</p>
        <div className="mt-2">
          <AlertasLista alertas={alertas} />
        </div>
      </Card>
      <AtualizarAuto />
    </main>
  );
}
