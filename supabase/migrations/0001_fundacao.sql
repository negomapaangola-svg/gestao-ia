create table public.lojas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(trim(nome)) between 1 and 120),
  dono_id uuid not null references auth.users(id) on delete restrict default auth.uid(),
  criado_em timestamptz not null default now()
);
create table public.membros (
  loja_id uuid not null references public.lojas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  papel text not null check (papel in ('dono','caixa','armazem')),
  primary key (loja_id, user_id)
);
create table public.armazens (
  id uuid primary key default gen_random_uuid(),
  loja_id uuid not null references public.lojas(id) on delete cascade,
  nome text not null
);
create index lojas_dono_id_idx on public.lojas(dono_id);
create index membros_user_id_idx on public.membros(user_id);
create index armazens_loja_id_idx on public.armazens(loja_id);

alter table public.lojas enable row level security;
alter table public.membros enable row level security;
alter table public.armazens enable row level security;

create or replace function public.e_membro(p_loja uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.membros m where m.loja_id = p_loja and m.user_id = (select auth.uid())); $$;

create or replace function public.papel_na_loja(p_loja uuid)
returns text language sql stable security definer set search_path = ''
as $$ select m.papel from public.membros m where m.loja_id = p_loja and m.user_id = (select auth.uid()); $$;

create or replace function public.lojas_apos_inserir()
returns trigger language plpgsql security definer set search_path = ''
as $$ begin
  insert into public.membros(loja_id, user_id, papel) values (new.id, new.dono_id, 'dono');
  insert into public.armazens(loja_id, nome) values (new.id, 'Loja'), (new.id, 'Casa');
  return new;
end; $$;

create trigger lojas_apos_inserir after insert on public.lojas
for each row execute function public.lojas_apos_inserir();

revoke all on function public.e_membro(uuid) from public, anon;
revoke all on function public.papel_na_loja(uuid) from public, anon;
revoke all on function public.lojas_apos_inserir() from public, anon, authenticated;
grant execute on function public.e_membro(uuid) to authenticated;
grant execute on function public.papel_na_loja(uuid) to authenticated;

revoke all on public.lojas, public.membros, public.armazens from anon;

create policy lojas_select on public.lojas for select to authenticated using (dono_id = (select auth.uid()) or public.e_membro(id));
create policy lojas_insert on public.lojas for insert to authenticated with check (dono_id = (select auth.uid()));
create policy lojas_update on public.lojas for update to authenticated using (public.papel_na_loja(id) = 'dono') with check (public.papel_na_loja(id) = 'dono' and dono_id = (select auth.uid()));
create policy lojas_delete on public.lojas for delete to authenticated using (public.papel_na_loja(id) = 'dono');

create policy membros_select on public.membros for select to authenticated using (public.e_membro(loja_id));
create policy membros_insert on public.membros for insert to authenticated with check (public.papel_na_loja(loja_id) = 'dono' and papel in ('caixa','armazem'));
create policy membros_update on public.membros for update to authenticated using (public.papel_na_loja(loja_id) = 'dono' and papel <> 'dono') with check (public.papel_na_loja(loja_id) = 'dono' and papel in ('caixa','armazem'));
create policy membros_delete on public.membros for delete to authenticated using (public.papel_na_loja(loja_id) = 'dono' and papel <> 'dono');

create policy armazens_select on public.armazens for select to authenticated using (public.e_membro(loja_id));
create policy armazens_insert on public.armazens for insert to authenticated with check (public.papel_na_loja(loja_id) = 'dono');
create policy armazens_update on public.armazens for update to authenticated using (public.papel_na_loja(loja_id) = 'dono') with check (public.papel_na_loja(loja_id) = 'dono');
create policy armazens_delete on public.armazens for delete to authenticated using (public.papel_na_loja(loja_id) = 'dono');
