-- MONSTRY X — ADM e Desenvolvedor editam as fichas dos kaijus oficiais e não oficiais. Rode DEPOIS do comando_tudo_novo.sql. Não apaga dados.
do $$ begin
  if to_regprocedure('public.mx_i_am_blocked()') is null then raise exception 'Rode primeiro o comando_tudo_novo.sql.'; end if;
end $$;

-- Guarda só o que foi mudado. A ficha original (do site) continua intacta e dá para voltar a ela.
create table if not exists public.mx_ficha_edits (
  creature_id text primary key check (creature_id ~ '^(MX|NO)-[0-9]+$'),
  data jsonb not null default '{}'::jsonb,
  user_id uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now());
alter table public.mx_ficha_edits enable row level security;
revoke all on public.mx_ficha_edits from public, anon, authenticated;

create or replace function public.mx_ficha_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and coalesce(public.mx_is_staff(), false) and not public.mx_i_am_blocked();
$$;

create or replace function public.mx_ficha_list()
returns table (creature_id text, data jsonb)
language sql stable security definer set search_path = '' as $$
  select e.creature_id, e.data from public.mx_ficha_edits e;
$$;

create or replace function public.mx_ficha_set(p_creature text, p_data jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare k text; v jsonb; textos text[] := array['name','height','weight','debut','status','year']; longos text[] := array['description','behavior','anatomy','ecology','capabilities','powerHow'];
begin
  if not public.mx_ficha_staff() then raise exception 'MX: apenas ADM e Desenvolvedor editam fichas.'; end if;
  if p_creature !~ '^(MX|NO)-[0-9]+$' then raise exception 'MX: só dá para editar fichas oficiais e não oficiais.'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'MX: dados inválidos.'; end if;
  for k, v in select * from jsonb_each(p_data) loop
    if k = any(textos) then
      if jsonb_typeof(v) <> 'string' or char_length(v #>> '{}') > (select (array[160,400,40])[case k when 'status' then 2 when 'year' then 3 else 1 end]) then raise exception 'MX: o campo % passou do tamanho.', k; end if;
      if k = 'year' and (v #>> '{}') !~ '^[0-9]{3,4}' then raise exception 'MX: o ano precisa começar com números (ex.: 1980).'; end if;
      if k = 'name' and char_length(trim(v #>> '{}')) < 1 then raise exception 'MX: o nome não pode ficar vazio.'; end if;
    elsif k = any(longos) then
      if jsonb_typeof(v) <> 'string' or char_length(v #>> '{}') > 6000 then raise exception 'MX: o campo % passou de 6000 letras.', k; end if;
      if k = 'powerHow' and char_length(v #>> '{}') > 1500 then raise exception 'MX: o campo % passou de 1500 letras.', k; end if;
    elsif k = 'type' then
      if jsonb_typeof(v) <> 'string' or (v #>> '{}') not in ('Terrestre','Voador','Marinho','Misto','Cósmico','Nanotecnológico','Mecha') then raise exception 'MX: tipo inválido.'; end if;
    elsif k = 'power' then
      if jsonb_typeof(v) <> 'string' or char_length(v #>> '{}') > 40 then raise exception 'MX: tipo de poder inválido.'; end if;
    elsif k = 'abilities' then
      if jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 30 or exists (select 1 from jsonb_array_elements(v) x where jsonb_typeof(x) <> 'string' or char_length(x #>> '{}') > 240) then
        raise exception 'MX: lista de habilidades inválida (até 30 linhas de 240 letras).'; end if;
    else raise exception 'MX: campo desconhecido: %.', k; end if;
  end loop;
  insert into public.mx_ficha_edits (creature_id, data, user_id) values (p_creature, p_data, auth.uid())
  on conflict (creature_id) do update set data = excluded.data, user_id = excluded.user_id, updated_at = now();
end $$;

create or replace function public.mx_ficha_reset(p_creature text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.mx_ficha_staff() then raise exception 'MX: apenas ADM e Desenvolvedor editam fichas.'; end if;
  delete from public.mx_ficha_edits where creature_id = p_creature;
end $$;

revoke all on function public.mx_ficha_staff(), public.mx_ficha_list(), public.mx_ficha_set(text,jsonb), public.mx_ficha_reset(text) from public, anon, authenticated;
grant execute on function public.mx_ficha_list() to anon, authenticated;
grant execute on function public.mx_ficha_staff(), public.mx_ficha_set(text,jsonb), public.mx_ficha_reset(text) to authenticated;

select 'FICHAS PRONTAS' as resultado;
