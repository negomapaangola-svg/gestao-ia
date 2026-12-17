-- Aplicada em producao a 2026-12-17. A Sessao D passou a permitir reabrir o Caixa (fecho_caixa.reaberto_em):
-- registar_pagamento_fiado so recusa quando existe fecho ATIVO (reaberto_em nulo), como bloquear_dia_fechado.
create or replace function public.registar_pagamento_fiado(p_loja uuid, p_cliente uuid, p_valor numeric, p_metodo text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_hoje date := (now() at time zone 'Africa/Luanda')::date;
  v_deve numeric; v_pago numeric; v_falta numeric; v_mov uuid; v_rec uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sem sessao iniciada'; end if;
  if public.papel_na_loja(p_loja) is null or public.papel_na_loja(p_loja) not in ('dono','caixa') then
    raise exception 'Sem permissao para registar pagamentos nesta loja';
  end if;
  if p_metodo is null or p_metodo not in ('dinheiro','tpa','transferencia') then raise exception 'Metodo de pagamento invalido'; end if;
  if p_valor is null or p_valor <= 0 or p_valor <> round(p_valor,2) then raise exception 'O valor do pagamento tem de ser positivo'; end if;
  perform 1 from public.lojas l where l.id = p_loja for update;
  if exists (select 1 from public.fecho_caixa f where f.loja_id=p_loja and f.data=v_hoje and f.reaberto_em is null) then
    raise exception 'O Caixa de hoje ja esta fechado. Nao e possivel registar recebimentos.';
  end if;
  perform 1 from public.clientes c where c.id=p_cliente and c.loja_id=p_loja for update;
  if not found then raise exception 'Cliente nao pertence a esta loja'; end if;
  select s.deve, s.pago, s.falta into v_deve, v_pago, v_falta from public.saldo_fiado_cliente(p_loja, p_cliente) s;
  if v_falta <= 0 then raise exception 'Este cliente nao tem dividas'; end if;
  if p_valor > v_falta then raise exception 'O valor excede o que falta pagar (% Kz)', v_falta; end if;
  insert into public.caixa_movimentos (loja_id, tipo, metodo, valor, descricao, origem, cliente_id)
  values (p_loja, 'entrada', p_metodo, p_valor, 'Pagamento de cliente', 'recebimento_cliente', p_cliente)
  returning id into v_mov;
  insert into public.recebimentos_fiado (loja_id, cliente_id, valor, metodo, caixa_movimento_id, data_operacional)
  values (p_loja, p_cliente, p_valor, p_metodo, v_mov, v_hoje) returning id into v_rec;
  return jsonb_build_object('recebimento_id', v_rec, 'valor', p_valor, 'deve', v_deve, 'pago', v_pago + p_valor, 'falta', v_falta - p_valor);
end; $$;
