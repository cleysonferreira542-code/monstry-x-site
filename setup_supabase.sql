-- MONSTRY X — cadastro, perfis e cargos.
-- Cole tudo no SQL Editor do Supabase e toque em Run. Pode rodar mais de uma vez.
-- Não apaga contas nem perfis. Se algo não for compatível, para com erro e não muda nada.
-- Nunca use a chave service_role no site.
begin;

do $$ begin
  if to_regclass('public.profiles') is null then return; end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='id' and data_type='uuid') then
    raise exception 'MONSTRY X: profiles não tem uma coluna id do tipo uuid. Nada foi alterado.';
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='cargo') then
    raise exception 'MONSTRY X: profiles usa a coluna "cargo". Nada foi alterado; o script precisa ser adaptado.';
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade
);
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists role text not null default 'Membro';
alter table public.profiles add column if not exists contributions_count integer not null default 0;
alter table public.profiles add column if not exists created_at timestamptz not null default now();

-- Remove só os extras de um script anterior do MONSTRY X, caso ele tenha sido rodado.
drop trigger if exists zz_mx_on_auth_user_created on auth.users;
drop function if exists public.mx_handle_new_user();
drop function if exists public.username_available(text);
drop policy if exists mx_profiles_select_own on public.profiles;
drop policy if exists mx_profiles_only_own on public.profiles;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='contributions') then
    execute 'update public.profiles set contributions_count = contributions where contributions_count = 0 and contributions > 0';
  end if;
end $$;

update public.profiles set username = 'usuario_' || substr(replace(id::text,'-',''),1,12)
 where username is null or trim(username) = '';
insert into public.profiles (id, username)
  select u.id, 'usuario_' || substr(replace(u.id::text,'-',''),1,12) from auth.users u
   where not exists (select 1 from public.profiles p where p.id = u.id);
alter table public.profiles alter column username set not null;

-- Regras dos campos ("not valid" = não reprova linhas antigas).
alter table public.profiles drop constraint if exists profiles_username_length;
alter table public.profiles drop constraint if exists profiles_username_chars;
alter table public.profiles drop constraint if exists profiles_role_allowed;
alter table public.profiles drop constraint if exists profiles_role_mx_check;
alter table public.profiles drop constraint if exists profiles_contributions_nonnegative;
alter table public.profiles add constraint profiles_username_length check (char_length(trim(username)) between 3 and 24) not valid;
alter table public.profiles add constraint profiles_username_chars check (username ~ '^[A-Za-z0-9_ ]+$') not valid;
alter table public.profiles add constraint profiles_role_allowed check (role in ('Membro','ADM','Desenvolvedor')) not valid;
alter table public.profiles add constraint profiles_contributions_nonnegative check (contributions_count >= 0) not valid;
create unique index if not exists profiles_username_case_insensitive on public.profiles (lower(username));

-- Pelo site, os perfis podem ser lidos; ninguém cria, altera ou apaga direto na tabela.
alter table public.profiles enable row level security;
drop policy if exists "Usuário cria o próprio perfil" on public.profiles;
drop policy if exists "Perfis são públicos para leitura" on public.profiles;
create policy "Perfis são públicos para leitura" on public.profiles for select using (true);
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to anon, authenticated;

-- Só a conta Desenvolvedor autenticada promove um Membro a ADM.
create or replace function public.grant_monstry_adm(target_username text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare changed integer;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'Desenvolvedor'
  ) then
    raise exception 'Apenas o Desenvolvedor pode gerenciar a equipe.';
  end if;
  update public.profiles set role='ADM'
   where lower(username)=lower(trim(target_username)) and role='Membro';
  get diagnostics changed = row_count;
  return changed = 1;
end $$;
revoke all on function public.grant_monstry_adm(text) from public, anon;
grant execute on function public.grant_monstry_adm(text) to authenticated;

-- Cria o perfil de cada conta nova, sempre como Membro.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare chosen text;
begin
  chosen := trim(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username',''), '\s+', ' ', 'g'));
  if char_length(chosen) not between 3 and 24 or chosen !~ '^[A-Za-z0-9_ ]+$' or lower(chosen) = 'clecle2972' then
    chosen := 'usuario_' || substr(replace(new.id::text,'-',''),1,12);
  end if;
  insert into public.profiles (id, username) values (new.id, chosen);
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

commit;
