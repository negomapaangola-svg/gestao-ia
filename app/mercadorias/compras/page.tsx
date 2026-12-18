import { Card } from '@/components/ui/card';
import { exigirContexto } from '@/lib/sessao';
import { createClient } from '@/lib/supabase/server';
import { formatarKz } from '@/lib/format';

type Linha = { produto_id: string; nome: string; unidade: string; stock_total: number | string; preco_custo: number | string };

export default async function Compras() {
  const { lojaId } = await exigirContexto(['dono', 'armazem']);
  const db = await createClient();
  const { data, error } = await db.rpc('lista_compras', { p_loja: lojaId, p_limite: 5 });
  const lista = (data ?? []) as Linha[];
  return (
    <main className="mx-auto max-w-md space-y-4 bg-bege p-4 pb-24 text-carvao">
      <h1 className="text-xl font-semibold">Lista de Compras</h1>
      <p>Produtos com 5 ou menos unidades no total dos armazéns.</p>
      {error ? (
        <p role="alert" className="text-[#D64545]">Não foi possível carregar a lista de compras.</p>
      ) : lista.length === 0 ? (
        <p>Nenhum produto a repor.</p>
      ) : (
        <ul className="space-y-3">
          {lista.slice(0, 7).map((l) => {
            const falta = Number(l.stock_total) <= 0;
            return (
              <li key={l.produto_id}>
                <Card>
                  <h2 className="font-semibold">{l.nome}</h2>
                  <p className={falta ? 'text-[#D64545]' : ''}>{falta ? 'Em falta' : `${Number(l.stock_total)} ${l.unidade}`}</p>
                  <p className="tabular-nums">Último custo: {formatarKz(Number(l.preco_custo))}</p>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {lista.length > 7 && <p>Mais {lista.length - 7} produtos a repor.</p>}
      <a className="block py-3 text-center underline" href="/mercadorias">Voltar a Mercadorias</a>
    </main>
  );
}
