-- Cenario ficticio para a concorrencia do Caixa. Variaveis psql: loja, dono, caixa, prod, cli.
-- Resultado: 1 venda em dinheiro de 1000 Kz e 1 venda a fiado de 1200 Kz (cliente ficticio).
insert into auth.users (id, email) values (:'dono', :'dono' || '@teste.local'), (:'caixa', :'caixa' || '@teste.local');
insert into public.lojas (id, nome, dono_id) values (:'loja', 'Loja Ficticia Concorrencia', :'dono');
insert into public.membros (loja_id, user_id, papel) values (:'loja', :'caixa', 'caixa');
insert into public.produtos (id, loja_id, nome, unidade, preco_custo, preco_venda, ativo)
  values (:'prod', :'loja', 'Produto Ficticio', 'pcs', 60, 100, true);
select id as arm from public.armazens where loja_id = :'loja' and nome = 'Loja' \gset
insert into public.stock_armazem (produto_id, armazem_id, loja_id, quantidade) values (:'prod', :'arm', :'loja', 100);
insert into public.clientes (id, loja_id, nome) values (:'cli', :'loja', 'Cliente Ficticio');

select set_config('request.jwt.claims', json_build_object('sub', :'dono', 'role', 'authenticated')::text, false);
set role authenticated;
select public.confirmar_venda(:'loja', jsonb_build_array(jsonb_build_object('produto_id', :'prod', 'armazem_id', :'arm', 'quantidade', 10)), '[{"metodo":"dinheiro","valor":1000}]'::jsonb) \g /dev/null
select public.confirmar_venda(:'loja', jsonb_build_array(jsonb_build_object('produto_id', :'prod', 'armazem_id', :'arm', 'quantidade', 12)), '[{"metodo":"fiado","valor":1200}]'::jsonb, :'cli'::uuid) \g /dev/null
reset role;
