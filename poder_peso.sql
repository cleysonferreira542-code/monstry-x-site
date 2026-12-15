-- MONSTRY X — kaijus da comunidade ganham "Tipo de poder" e "Como o poder funciona", e o peso pode ser escrito com unidade (85000 t, 300 kg).
-- Rode DEPOIS do permissoes.sql / comando_tudo_novo.sql. Não apaga dados. Pode rodar mais de uma vez.
begin;
do $$ begin
  if to_regclass('public.mx_contributions') is null then raise exception 'Rode primeiro o comando_tudo_novo.sql e depois este.'; end if;
end $$;

create or replace function public.mx_kaiju_details(d jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare result jsonb := '{}'::jsonb; k text; v text;
begin
  if d is null or jsonb_typeof(d) <> 'object' then return result; end if;
  foreach k in array array['tipo','cenario','altura','peso','poder','poder_como','origem','habitat','habilidades','aparencia','historia','comportamento','formas','evolucoes','fraquezas','relacoes','destino'] loop
    v := trim(coalesce(d ->> k, ''));
    continue when v = '';
    if k = 'tipo' and v not in ('Terrestre','Voador','Marinho','Misto','Cósmico','Nanotecnológico','Mecha') then raise exception 'MX: tipo inválido.'; end if;
    if k = 'destino' and v <> 'nao_oficial' then raise exception 'MX: aba inválida.'; end if;
    if k = 'cenario' and v !~ '^(MX|NO|CID|HAB)-[A-Z0-9]{3,5}$' then raise exception 'MX: cenário inválido.'; end if;
    if k in ('altura','peso') and (v !~ '^[0-9]' or char_length(v) > 60) then raise exception 'MX: escreva % começando por números, com a unidade (ex.: 120 m, 85000 t, 300 kg).', k; end if;
    if k = 'poder' and char_length(v) > 40 then raise exception 'MX: tipo de poder inválido.'; end if;
    if char_length(v) > 1500 then raise exception 'MX: cada campo da ficha vai até 1500 letras.'; end if;
    result := result || jsonb_build_object(k, v);
  end loop;
  return result;
end $$;
revoke all on function public.mx_kaiju_details(jsonb) from public, anon, authenticated;
commit;

select 'PODER, PESO E HABITATS PRONTOS' as resultado;
