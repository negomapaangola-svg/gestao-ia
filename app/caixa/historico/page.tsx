import { Card } from '@/components/ui/card';
import { exigirContexto } from '@/lib/sessao';
import { createClient } from '@/lib/supabase/server';
import { formatarKz } from '@/lib/format';

const quando = new Intl.DateTimeFormat('pt-AO', { timeZone: 'Africa/Luanda', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

type Fecho = {
  fecho_id: string;
  data: string;
  sistema_dinheiro: number | string;
  contado: number | string;
  diferenca: number | string;
  motivo: string | null;
  fechado_por_email: string | null;
  fechado_em: string;
  ativo: boolean;
  reaberto_em: string | null;
  reaberto_por_email: string | null;
  motivo_reabertura: string | null;
};

export default async function HistoricoFechos({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const { lojaId } = await exigirContexto(['dono', 'caixa']);
  const db = await createClient();
  const { pagina } = await searchParams;
  const p = Math.min(100000, Math.max(0, Number.parseInt(pagina ?? '', 10) || 0));
  const { data, error } = await db.rpc('historico_fechos', { p_loja: lojaId, p_limite: 8, p_deslocamento: p * 7 });
  const lista = (data ?? []) as Fecho[];

  return (
    <main className="mx-auto max-w-md space-y-4 bg-bege p-4 pb-24 text-carvao">
      <header>
        <h1 className="text-xl font-semibold">Histórico de Fechos</h1>
        <p>Luanda</p>
      </header>
      {error ? (
        <p role="alert">Não foi possível carregar o histórico de fechos.</p>
      ) : lista.length === 0 ? (
        <p>Sem fechos nesta página.</p>
      ) : (
        <ul className="space-y-3">
          {lista.slice(0, 7).map((f) => {
            const dif = Number(f.diferenca);
            return (
              <li key={f.fecho_id}>
                <Card>
                  <h2 className="font-semibold">
                    {f.data.split('-').reverse().join('/')}{f.ativo ? '' : ' · Reaberto'}
                  </h2>
                  <dl className="mt-2 space-y-1">
                    <div className="flex justify-between"><dt>Sistema diz</dt><dd className="tabular-nums">{formatarKz(Number(f.sistema_dinheiro))}</dd></div>
                    <div className="flex justify-between"><dt>Contado na mão</dt><dd className="tabular-nums">{formatarKz(Number(f.contado))}</dd></div>
                    <div className="flex justify-between"><dt>Diferença</dt><dd className={dif < 0 ? 'tabular-nums text-[#D64545]' : 'tabular-nums'}>{formatarKz(dif)}</dd></div>
                  </dl>
                  {f.motivo && <p className="mt-2">Motivo: {f.motivo}</p>}
                  <p className="mt-2 text-sm">Fechado por {f.fechado_por_email ?? '—'} · {quando.format(new Date(f.fechado_em))}</p>
                  {f.reaberto_em && (
                    <p className="mt-1 text-sm">
                      Reaberto por {f.reaberto_por_email ?? '—'} · {quando.format(new Date(f.reaberto_em))}{f.motivo_reabertura ? ` · ${f.motivo_reabertura}` : ''}
                    </p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <nav className="flex gap-4" aria-label="Páginas do histórico">
        {p > 0 && <a className="underline" href={'?pagina=' + (p - 1)}>Anterior</a>}
        {lista.length > 7 && <a className="underline" href={'?pagina=' + (p + 1)}>Ver mais</a>}
      </nav>
      <a className="block py-3 text-center underline" href="/caixa">Voltar ao Caixa</a>
    </main>
  );
}
