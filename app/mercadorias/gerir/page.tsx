import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { AvisoOk } from '@/components/ui/aviso-ok';
import { exigirContexto } from '@/lib/sessao';
import { createClient } from '@/lib/supabase/server';
import { listarMercadorias } from '@/features/mercadorias/dados';
import type { Unidade } from '@/features/mercadorias/tipos';
import { lerPrecoMercadoria, lerQuantidadeMercadoria } from '@/features/mercadorias/valores';
import { formatarKz } from '@/lib/format';

const campo = 'min-h-12 w-full rounded-xl border border-current bg-transparent px-3';
const principal = 'min-h-12 w-full rounded-xl bg-verde px-4 font-semibold text-carvao';
const UNIDADES = ['pcs', 'kg', 'ltrs'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

const mensagens: Record<string, string> = {
  dados: 'Verifica os dados introduzidos.',
  stock: 'Stock insuficiente no armazém de origem.',
  armazens: 'Escolhe dois armazéns diferentes.',
  permissao: 'Sem permissão para esta operação.',
  gravar: 'Não foi possível concluir a operação. Tenta novamente.',
};

async function editar(form: FormData) {
  'use server';
  const { lojaId } = await exigirContexto(['dono', 'armazem']);
  const id = String(form.get('produto') ?? '');
  const nome = String(form.get('nome') ?? '').trim();
  const unidade = String(form.get('unidade') ?? '');
  const preco = String(form.get('preco') ?? '').trim();
  const validade = String(form.get('validade') ?? '').trim();
  const leituraPreco = lerPrecoMercadoria(preco);
  const centimos = leituraPreco.ok ? leituraPreco.valor : -1;
  if (!UUID.test(id) || !nome || nome.length > 120 || !UNIDADES.includes(unidade) || centimos < 0 || (validade && !DATA.test(validade))) {
    redirect(`/mercadorias/gerir?produto=${UUID.test(id) ? id : ''}&erro=dados`);
  }
  const db = await createClient();
  const { data: dono } = await db.from('produtos').select('id').eq('id', id).eq('loja_id', lojaId).maybeSingle();
  if (!dono) redirect('/mercadorias/gerir?erro=dados');
  const { error } = await db.rpc('editar_produto', { p_produto: id, p_nome: nome, p_unidade: unidade, p_preco_venda: centimos / 100, p_validade: validade || null });
  redirect(`/mercadorias/gerir?produto=${id}&${error ? (error.code === '42501' ? 'erro=permissao' : 'erro=gravar') : 'ok=editado'}`);
}

async function transferir(form: FormData) {
  'use server';
  const { lojaId } = await exigirContexto(['dono', 'armazem']);
  const id = String(form.get('produto') ?? '');
  const origem = String(form.get('origem') ?? '');
  const destino = String(form.get('destino') ?? '');
  const qtd = String(form.get('quantidade') ?? '').trim();
  if (!UUID.test(id) || !UUID.test(origem) || !UUID.test(destino)) {
    redirect(`/mercadorias/gerir?produto=${UUID.test(id) ? id : ''}&erro=dados`);
  }
  if (origem === destino) redirect(`/mercadorias/gerir?produto=${id}&erro=armazens`);
  const db = await createClient();
  const { data: dono } = await db.from('produtos').select('id, unidade').eq('id', id).eq('loja_id', lojaId).maybeSingle();
  if (!dono) redirect('/mercadorias/gerir?erro=dados');
  const leituraQtd = lerQuantidadeMercadoria(qtd, dono.unidade as Unidade);
  const milesimas = leituraQtd.ok ? leituraQtd.valor : 0;
  if (milesimas <= 0) redirect(`/mercadorias/gerir?produto=${id}&erro=dados`);
  const { error } = await db.rpc('transferir_stock', { p_produto: id, p_origem: origem, p_destino: destino, p_quantidade: milesimas / 1000 });
  const erro = !error ? null : error.code === '42501' ? 'permissao' : error.message.includes('insuficiente') ? 'stock' : 'gravar';
  redirect(`/mercadorias/gerir?produto=${id}&${erro ? 'erro=' + erro : 'ok=transferido'}`);
}

export default async function Gerir({ searchParams }: { searchParams: Promise<{ produto?: string; erro?: string; ok?: string }> }) {
  const { lojaId } = await exigirContexto(['dono', 'armazem']);
  const { produto, erro, ok } = await searchParams;
  const { produtos, armazens } = await listarMercadorias(lojaId, 'dono');
  const p = produtos.find((x) => x.id === produto);
  const nomeArm = (id: string) => armazens.find((a) => a.id === id)?.nome ?? '';

  return (
    <main className="mx-auto max-w-md space-y-4 bg-bege p-4 pb-24 text-carvao">
      <h1 className="text-xl font-semibold">Gerir Mercadorias</h1>
      {erro && Object.hasOwn(mensagens, erro) && <p role="alert" className="text-vermelho">{mensagens[erro]}</p>}
      {ok === 'editado' && <AvisoOk mensagem="Produto atualizado." />}
      {ok === 'transferido' && <AvisoOk mensagem="Transferência registada." />}
      {!p ? (
        <ul className="space-y-2">
          {produtos.slice(0, 7).map((x) => (
            <li key={x.id}><a className="block py-3 underline" href={`?produto=${x.id}`}>{x.nome}</a></li>
          ))}
          {produtos.length === 0 && <li>Sem produtos.</li>}
        </ul>
      ) : (
        <>
          <Card>
            <h2 className="font-semibold">{p.nome}</h2>
            <ul className="mt-2 space-y-1">
              {armazens.map((a) => <li key={a.id} className="flex justify-between"><span>{a.nome}</span><span className="tabular-nums">{p.stock[a.id] ?? 0} {p.unidade}</span></li>)}
            </ul>
            <p className="mt-2">Preço de venda: {formatarKz(p.preco_venda)}</p>
          </Card>
          <form action={editar} className="space-y-3">
            <h2 className="font-semibold">Editar produto</h2>
            <input type="hidden" name="produto" value={p.id} />
            <label className="block">Nome<input className={campo} name="nome" defaultValue={p.nome} maxLength={120} required /></label>
            <label className="block">Unidade<select className={campo} name="unidade" defaultValue={p.unidade}>{UNIDADES.map((u) => <option key={u} value={u}>{u}</option>)}</select></label>
            <label className="block">Preço de venda (Kz)<input className={campo} name="preco" inputMode="decimal" defaultValue={String(p.preco_venda).replace('.', ',')} required /></label>
            <label className="block">Validade<input className={campo} name="validade" type="date" defaultValue={p.validade ?? ''} /></label>
            <button className={principal}>Guardar</button>
          </form>
          {armazens.length > 1 && (
            <form action={transferir} className="space-y-3">
              <h2 className="font-semibold">Transferir entre armazéns</h2>
              <input type="hidden" name="produto" value={p.id} />
              <label className="block">De<select className={campo} name="origem" defaultValue={armazens[0].id}>{armazens.map((a) => <option key={a.id} value={a.id}>{a.nome} ({p.stock[a.id] ?? 0})</option>)}</select></label>
              <label className="block">Para<select className={campo} name="destino" defaultValue={armazens[1].id}>{armazens.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
              <label className="block">Quantidade<input className={campo} name="quantidade" inputMode="decimal" required /></label>
              <button className={principal}>Transferir</button>
            </form>
          )}
          <a className="block py-3 text-center underline" href="/mercadorias/gerir">Outros produtos</a>
        </>
      )}
      <a className="block py-3 text-center underline" href="/mercadorias">Voltar a Mercadorias</a>
    </main>
  );
}
