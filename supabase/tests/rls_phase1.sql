-- Automatische Tests Phase 1. Jeder Fehler bricht ab (ON_ERROR_STOP).
\set ON_ERROR_STOP 1
grant usage on schema public to authenticated;
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a'),  -- Admin A
  ('00000000-0000-0000-0000-00000000000b'),  -- Admin B (andere Firma)
  ('00000000-0000-0000-0000-00000000000c'),  -- Bewohner
  ('00000000-0000-0000-0000-00000000000d');  -- Angreifer

create temp table t_ctx(k text primary key, v text);
grant all on t_ctx to authenticated;
set role authenticated;

-- Admin A: Organisation + Gebäude 24 Wohnungen / 2 Stiegen
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
insert into t_ctx select 'org', create_organization('HV Linz')::text;
insert into t_ctx select 'bld', create_building((select v::uuid from t_ctx where k='org'),'Haus A','Teststr 1','4020','Linz',2,24)::text;
do $$ begin
  if (select count(*) from units where building_id=(select v::uuid from t_ctx where k='bld')) <> 24 then raise exception 'FAIL: 24 Wohnungen erwartet'; end if;
  if (select max(top::int) from units where stiege=1) <> 12 or (select min(top::int) from units where stiege=2) <> 13 then raise exception 'FAIL: Verteilung Stiege 1: 1–12, Stiege 2: 13–24'; end if;
end $$;

-- Einladung per E-Mail für Top 7
insert into t_ctx select 'unit', id::text from units where top='7';
insert into t_ctx select 'code', code from create_invite((select v::uuid from t_ctx where k='unit'),'email','Bewohner@Example.at');
do $$ begin
  if (select v from t_ctx where k='code') !~ '^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$' then raise exception 'FAIL: Codeformat'; end if;
  if (select email from invites limit 1) <> 'bewohner@example.at' then raise exception 'FAIL: E-Mail normalisiert'; end if;
  if exists (select 1 from invites where code_hash = (select v from t_ctx where k='code')) then raise exception 'FAIL: Klartext gespeichert'; end if;
end $$;

-- Admin B sieht nichts von A und darf keine Einladung für A erstellen
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false);
do $$ begin
  if (select count(*) from buildings) <> 0 or (select count(*) from units) <> 0 or (select count(*) from invites) <> 0 then raise exception 'FAIL: fremde Firma sieht Daten'; end if;
  begin
    perform create_invite((select v::uuid from t_ctx where k='unit'),'office_qr');
    raise exception 'FAIL: fremde Firma konnte Einladung erstellen';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

-- Bewohner löst Code ein (klein geschrieben, ohne Bindestrich)
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000c',false);
do $$ begin
  if redeem_invite(lower(replace((select v from t_ctx where k='code'),'-','')),'Test','ar') is null then raise exception 'FAIL: Einlösen'; end if;
  if (select count(*) from units) <> 1 then raise exception 'FAIL: Bewohner sieht nur seine Wohnung'; end if;
  if (select count(*) from invites) <> 0 then raise exception 'FAIL: Bewohner sieht Einladungen'; end if;
end $$;

-- Angreifer: Code schon benutzt → NULL; nach 5 Versuchen gesperrt
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000d',false);
do $$ declare n int; begin
  if redeem_invite((select v from t_ctx where k='code'),'X','de') is not null then raise exception 'FAIL: Code zweimal nutzbar'; end if;
  for n in 1..4 loop perform redeem_invite('AAAA-AAAA','X','de'); end loop;
  begin
    perform redeem_invite('BBBB-BBBB','X','de');
    raise exception 'FAIL: kein Limit nach 5 Versuchen';
  exception when others then
    if sqlerrm <> 'too_many_attempts' then raise; end if;
  end;
end $$;

-- Büro-QR: 15 Minuten gültig, alte offene Einladung derselben Methode wird ungültig
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
do $$ declare e1 timestamptz; begin
  select expires_at into e1 from create_invite((select id from units where top='8'),'office_qr');
  if e1 > now() + interval '16 minutes' then raise exception 'FAIL: QR länger als 15 Min'; end if;
  perform create_invite((select id from units where top='8'),'office_qr');
  if (select count(*) from invites i join units u on u.id=i.unit_id where u.top='8' and i.expires_at > now()) <> 1 then raise exception 'FAIL: alter QR noch gültig'; end if;
end $$;

reset role;
\echo ALLE TESTS BESTANDEN
