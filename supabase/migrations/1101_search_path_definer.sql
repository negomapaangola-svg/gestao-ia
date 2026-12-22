-- 1101: fecha o search_path das duas funcoes SECURITY DEFINER que ainda usavam public
-- e retira a execucao directa da funcao de trigger. Os corpos ja qualificam tudo com public.

alter function public.registar_entrada_stock(uuid, numeric, numeric, numeric, date, uuid, text, text)
  set search_path = '';

alter function public.listar_mercadorias_gestao(uuid)
  set search_path = '';

revoke all on function public.bloquear_apagar_cliente_com_divida()
  from public, anon, authenticated;
