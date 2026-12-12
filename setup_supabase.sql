-- MONSTRY X — Etapa 3: execute este arquivo no SQL Editor do seu projeto Supabase.
-- Perfis públicos básicos; senhas permanecem sob responsabilidade do Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Usuário MONSTRY X' check (char_length(display_name) between 2 and 32),
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  role text not null default 'Membro' check (role in ('Membro','Colaborador','Moderador','Administrador')),
  contributions_count integer not null default 0 check (contributions_count >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Perfis são públicos para leitura" on public.profiles;
create policy "Perfis são públicos para leitura" on public.profiles for select using (true);

drop policy if exists "Usuário cria o próprio perfil" on public.profiles;
create policy "Usuário cria o próprio perfil" on public.profiles for insert with check (auth.uid() = id and role = 'Membro' and contributions_count = 0);

-- Edição de perfil e atribuição de cargos serão liberadas numa etapa posterior
-- com validação própria. Por enquanto, o navegador não pode alterar cargos nem contadores.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, username)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Usuário MONSTRY X'),
    lower(coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), 'mx_' || substr(new.id::text, 1, 8)))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
