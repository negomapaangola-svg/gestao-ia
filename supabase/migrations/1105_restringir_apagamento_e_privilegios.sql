drop policy lojas_delete on public.lojas;
drop policy armazens_delete on public.armazens;
revoke truncate, trigger, references on all tables in schema public from authenticated;
