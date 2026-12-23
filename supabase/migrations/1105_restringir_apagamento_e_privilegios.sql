drop policy lojas_delete on public.lojas;
drop policy armazens_delete on public.armazens;
revoke truncate, trigger, references, maintain on all tables in schema public from authenticated, anon;
alter default privileges for role postgres in schema public revoke truncate, trigger, references, maintain on tables from authenticated, anon;
