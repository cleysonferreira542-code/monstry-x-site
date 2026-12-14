-- Rode SOMENTE no SQL Editor do Supabase (só você tem acesso a ele).
-- 1) Antes, crie sua conta pelo site com um nome provisório.
-- 2) Troque o e-mail abaixo pelo e-mail dessa conta e toque em Run.
do $$
declare
  meu_email text := 'COLOQUE_SEU_EMAIL_AQUI';
  meu_id uuid;
begin
  select id into meu_id from auth.users where lower(email) = lower(meu_email);
  if meu_id is null then raise exception 'Nenhuma conta com esse e-mail.'; end if;
  if exists (select 1 from public.profiles where lower(username) = 'clecle2972' and id <> meu_id) then
    raise exception 'Outra conta já usa o nome clecle2972. Nada foi alterado.';
  end if;
  update public.profiles set username = 'clecle2972', role = 'Desenvolvedor' where id = meu_id;
  if not found then raise exception 'Essa conta não tem perfil. Rode setup_supabase.sql primeiro.'; end if;
end $$;
select username, role from public.profiles where lower(username) = 'clecle2972';
