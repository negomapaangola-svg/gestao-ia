-- TEMPORARIO: prova que uma falha de teste SQL faz o job falhar no PR. Remover a seguir.
do $$ begin
  assert 1 = 2, 'falha deliberada da Sessao I';
end $$;
