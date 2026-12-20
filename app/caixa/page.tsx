import { redirect } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { AvisoOk } from '@/components/ui/aviso-ok';
import { exigirContexto } from '@/lib/sessao';
import { createClient } from '@/lib/supabase/server';
import { formatarKz } from '@/lib/format';
import { Fecho } from './fecho';

const hora = new Intl.DateTimeFormat('pt-AO', {timeZone:'Africa/Luanda',hour:'2-digit',minute:'2-digit'});
const principal = 'min-h-12 w-full rounded-xl bg-verde px-4 font-semibold text-carvao';
const campo = 'min-h-12 w-full rounded-xl border border-current bg-transparent px-3';

async function gravar(tipo: 'saida' | 'fecho' | 'reabrir', dia: string, form: FormData) {
  'use server';
  const { lojaId, papel } = await exigirContexto(['dono','caixa']);
  const db = await createClient();
  const raw = String(form.get('valor') ?? '').trim();
  const motivo = String(form.get('motivo') ?? '').trim();
  if (motivo.length > 200) redirect('/caixa?erro=valor');
  const {data: hoje, error: erroDia} = await db.rpc('caixa_resumo',{p_loja:lojaId}).single<{data:string}>();
  if (erroDia || hoje?.data !== dia) redirect('/caixa?erro=dia');
  if (tipo === 'reabrir') {
    if (papel !== 'dono') redirect('/caixa?erro=permissao');
    if (!motivo) redirect('/caixa?modo=reabrir&erro=reabrir');
    const {error: erroReabrir} = await db.rpc('reabrir_caixa',{p_loja:lojaId,p_motivo:motivo,p_data:dia});
    redirect(erroReabrir ? '/caixa?erro=gravar' : '/caixa');
  }
  if (!/^\d{1,12}([,.]\d{1,2})?$/.test(raw)) redirect('/caixa?erro=valor');
  const valor = Number(raw.replace(',','.'));
  if (tipo === 'saida' && (!motivo || valor <= 0)) redirect('/caixa?erro=saida');
  const {error} = tipo === 'saida'
    ? await db.rpc('registar_saida',{p_loja:lojaId,p_valor:valor,p_motivo:motivo})
    : await db.rpc('fechar_caixa',{p_loja:lojaId,p_contado:valor,p_motivo:motivo || null,p_data:dia});
  if (error) redirect('/caixa?erro=' + (error.message.includes('motivo da diferenca') ? 'motivo' : error.message.includes('ja foi fechado') ? 'fechado' : 'gravar'));
  redirect(tipo === 'saida' ? '/caixa?ok=saida' : '/caixa');
}

type Resumo = {data:string; fechado:boolean; dinheiro_fisico:number; tpa:number; transferencia:number; pagamentos_clientes:number};
const erros: Record<string,string> = {valor:'Introduz um valor válido em Kz.',saida:'Indica um valor positivo e o motivo da saída.',dia:'O dia mudou ou não pôde ser confirmado. Revê o Caixa e tenta novamente.',motivo:'Indica o motivo da diferença.',fechado:'O Caixa deste dia já foi fechado.',reabrir:'Indica o motivo da reabertura.',permissao:'Só o Dono pode reabrir o Caixa.',gravar:'Não foi possível concluir a operação. Confirma o estado do Caixa antes de tentar novamente.'};
const metodos: Record<string,string> = {dinheiro:'Dinheiro',tpa:'TPA',transferencia:'Transferência'};

export default async function Caixa({searchParams}: {searchParams: Promise<{erro?:string; ok?:string; modo?:string; pagina?:string}>}) {
  const {lojaId, papel} = await exigirContexto(['dono','caixa']);
  const db = await createClient();
  const {erro,ok,modo,pagina} = await searchParams;
  const p = Math.min(100000, Math.max(0, Number.parseInt(pagina ?? '',10) || 0));
  const {data:r,error} = await db.rpc('caixa_resumo',{p_loja:lojaId}).single<Resumo>();
  if (error || !r) return <main className="mx-auto max-w-md p-4" role="alert">Não foi possível consultar o Caixa.</main>;
  const {data:mov,error:erroMov} = await db.from('caixa_movimentos').select('id,tipo,metodo,origem,descricao,valor,criado_em').eq('loja_id',lojaId).eq('data_operacional',r.data).order('criado_em',{ascending:false}).order('id',{ascending:false}).range(p*7,p*7+7);
  const {data:f} = await db.from('fecho_caixa').select('sistema_dinheiro,contado,diferenca,motivo,fechado_em').eq('loja_id',lojaId).eq('data',r.data).is('reaberto_em',null).maybeSingle();
  const fechado = r.fechado || !!f;
  return <main className="mx-auto max-w-md space-y-4 bg-bege p-4 pb-24 text-carvao">
    <header><h1 className="text-xl font-semibold">Caixa de Hoje</h1><p>{r.data.split('-').reverse().join('/')} · Luanda{fechado ? ' · Fechado' : ''}</p></header>
    {ok === 'saida' && <AvisoOk mensagem="Saída registada." />}
    {erro && Object.hasOwn(erros,erro) && <p role="alert">{erros[erro]}</p>}
    <Card><dl className="grid grid-cols-2 gap-3">{([['Dinheiro físico',r.dinheiro_fisico],['TPA · Banco',r.tpa],['Transferência · Banco',r.transferencia],['Pagamentos de Clientes',r.pagamentos_clientes]] as const).map(([nome,valor]) => <div key={nome}><dt>{nome}</dt><dd className="font-semibold tabular-nums">{formatarKz(valor)}</dd></div>)}</dl></Card>
    {f && <Card><h2 className="font-semibold">Fecho às {hora.format(new Date(f.fechado_em))}</h2><dl><div>Sistema diz: {formatarKz(f.sistema_dinheiro)}</div><div>Contado na mão: {formatarKz(f.contado)}</div><div>Diferença: {formatarKz(f.diferenca)}</div></dl>{f.motivo && <p>Motivo: {f.motivo}</p>}</Card>}
    <section><h2 className="font-semibold">Movimentos</h2>{erroMov ? <p role="alert">Não foi possível carregar os movimentos.</p> : !mov?.length ? <p>Sem movimentos nesta página.</p> : <ul className="space-y-2">{mov.slice(0,7).map(m => <li key={m.id} className="flex justify-between gap-3 py-2"><div className="min-w-0 break-words"><p><span className={m.tipo === 'saida' ? 'text-vermelho' : 'text-verde'}>{m.tipo === 'saida' ? 'Saída' : 'Entrada'}</span> · {hora.format(new Date(m.criado_em))}</p><p>{m.descricao || (m.origem === 'recebimento_cliente' ? 'Pagamento de Cliente' : 'Venda')} · {metodos[m.metodo ?? ''] ?? '—'}</p></div><p className="shrink-0 tabular-nums">{formatarKz(m.valor)}</p></li>)}</ul>}
    <nav className="flex gap-4" aria-label="Páginas de movimentos">{p > 0 && <a className="underline" href={'?pagina='+ (p-1)}>Anterior</a>}{(mov?.length ?? 0) > 7 && <a className="underline" href={'?pagina='+ (p+1)}>Ver mais</a>}</nav></section>
    {!fechado && <section className="space-y-3" aria-label="Operações do Caixa">
      {modo === 'fecho' ? <Fecho sistema={r.dinheiro_fisico} acao={gravar.bind(null,'fecho',r.data)} /> : modo === 'saida' ? <form action={gravar.bind(null,'saida',r.data)} className="space-y-3"><h2 className="font-semibold">Nova Saída</h2><label className="block">Valor (Kz)<input className={campo} name="valor" inputMode="decimal" required /></label><label className="block">Motivo<input className={campo} name="motivo" maxLength={200} required /></label><button className={principal}>Confirmar saída</button></form> : <><a className="block min-h-12 rounded-xl bg-verde px-4 py-3 text-center font-semibold" href="?modo=saida">+ Nova Saída</a><a className="block py-3 text-center underline" href="?modo=fecho">Fechar Caixa</a></>}
      {modo && <a className="block py-3 text-center underline" href="/caixa">Voltar ao Caixa</a>}
    </section>}
    {fechado && papel === 'dono' && <section className="space-y-3" aria-label="Reabrir Caixa">
      {modo === 'reabrir' ? <form action={gravar.bind(null,'reabrir',r.data)} className="space-y-3"><h2 className="font-semibold">Reabrir Caixa</h2><p>O fecho anterior fica guardado no histórico. Depois de corrigires, tens de fechar o Caixa outra vez.</p><label className="block">Motivo da reabertura<input className={campo} name="motivo" maxLength={200} required /></label><button className={principal}>Confirmar reabertura</button><a className="block py-3 text-center underline" href="/caixa">Cancelar</a></form> : <a className="block py-3 text-center underline" href="?modo=reabrir">Reabrir Caixa</a>}
    </section>}
    <a className="block py-3 text-center underline" href="/caixa/historico">Histórico de fechos</a>
  </main>;
}
