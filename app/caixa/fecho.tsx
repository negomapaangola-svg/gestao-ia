'use client';

import {useState} from 'react';
import {useFormStatus} from 'react-dom';
import {formatarKz} from '@/lib/format';

function Confirmar() {
  const {pending} = useFormStatus();
  return <button disabled={pending} className="min-h-12 w-full rounded-xl bg-verde px-4 font-semibold text-carvao">{pending ? 'A fechar…' : 'Confirmar fecho'}</button>;
}

export function Fecho({sistema,acao}: {sistema:number; acao:(dados:FormData)=>Promise<void>}) {
  const [valor,setValor] = useState('');
  const limpo = valor.trim();
  const contado = /^\d{1,12}([,.]\d{1,2})?$/.test(limpo) ? Math.round(Number(limpo.replace(',','.'))*100) : null;
  const diferenca = contado === null ? null : (contado - Math.round(sistema*100))/100;
  const campo = 'min-h-12 w-full rounded-xl border border-current bg-transparent px-3';
  return <form action={acao} className="space-y-3">
    <h2 className="font-semibold">Fechar Caixa</h2>
    <p>Conta só o dinheiro físico. Depois de fechar, só o Dono pode reabrir o dia.</p>
    <p>Sistema diz: {formatarKz(sistema)}</p>
    <label className="block">Contado na mão (Kz)<input className={campo} name="valor" inputMode="decimal" value={valor} onChange={e=>setValor(e.target.value)} required /></label>
    <p aria-live="polite">Diferença: {diferenca === null ? '—' : formatarKz(diferenca)}</p>
    <label className="block">Motivo da diferença<input className={campo} name="motivo" maxLength={200} required={diferenca !== null && diferenca !== 0} /></label>
    <Confirmar />
  </form>;
}
