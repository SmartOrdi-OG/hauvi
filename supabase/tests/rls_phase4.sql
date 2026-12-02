-- Automatische Tests: Bewohner-Daten für die Verwaltung, Telefon, Auszug (Migration 0006).
\set ON_ERROR_STOP 1
insert into auth.users values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@hv4.at'),   -- Verwaltung
  ('00000000-0000-0000-0000-0000000000a2', 'anna@example.at'), -- Bewohnerin Top 1
  ('00000000-0000-0000-0000-0000000000a3', 'bob@example.at'),  -- Bewohner Top 2
  ('00000000-0000-0000-0000-0000000000a4', 'fremd@hv-x.at');   -- andere Verwaltung

create temp table t4(k text primary key, v text);
grant all on t4 to authenticated;
set role authenticated;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a1',false);
insert into t4 select 'org', create_organization('HV Phase4')::text;
insert into t4 select 'bld', create_building((select v::uuid from t4 where k='org'),'Haus P4','Weg 4','4020','Linz',1,2)::text;
insert into t4 select 'c1', code from create_invite((select id from units where building_id=(select v::uuid from t4 where k='bld') and top='1'),'office_qr');
insert into t4 select 'c2', code from create_invite((select id from units where building_id=(select v::uuid from t4 where k='bld') and top='2'),'office_qr');

-- Anna aktiviert sich und gibt eine Telefonnummer an; ungültige Nummer wird abgelehnt
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a2',false);
select redeem_invite((select v from t4 where k='c1'),'Anna','de');
select set_my_phone('+43 660 1234567');
do $$ begin
  begin perform set_my_phone('ruf mich an'); raise exception 'FAIL: ungültige Telefonnummer akzeptiert';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
  if (select phone from residents) <> '+43 660 1234567' then raise exception 'FAIL: Telefon nicht gespeichert'; end if;
end $$;

-- Bob aktiviert sich ohne Telefon
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a3',false);
select redeem_invite((select v from t4 where k='c2'),'Bob','tr');
do $$ begin
  -- Bob sieht nur sich selbst, weder direkt noch über die Verwaltungs-Funktion
  if (select count(*) from residents) <> 1 then raise exception 'FAIL: Bewohner sieht Nachbarn'; end if;
  if (select count(*) from building_residents((select v::uuid from t4 where k='bld'))) <> 0 then raise exception 'FAIL: Bewohner liest Bewohnerliste'; end if;
  -- Bob kann niemanden ausziehen lassen
  begin perform move_out_resident((select r.id from residents r limit 1)); raise exception 'FAIL: Bewohner darf Auszug';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
end $$;

-- Andere Verwaltung sieht nichts und darf nichts
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a4',false);
select create_organization('Fremde HV');
do $$ begin
  if (select count(*) from building_residents((select v::uuid from t4 where k='bld'))) <> 0 then raise exception 'FAIL: fremde Verwaltung sieht Bewohner'; end if;
end $$;

-- Eigene Verwaltung: sieht Name, E-Mail, Telefon, Sprache
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a1',false);
do $$ declare r record; begin
  if (select count(*) from building_residents((select v::uuid from t4 where k='bld'))) <> 2 then raise exception 'FAIL: Bewohnerliste unvollständig'; end if;
  select * into r from building_residents((select v::uuid from t4 where k='bld')) where display_name = 'Anna';
  if r.email <> 'anna@example.at' or r.phone <> '+43 660 1234567' or r.language <> 'de' then raise exception 'FAIL: Daten Anna: %', r; end if;
  select * into r from building_residents((select v::uuid from t4 where k='bld')) where display_name = 'Bob';
  if r.email <> 'bob@example.at' or r.phone is not null then raise exception 'FAIL: Daten Bob: %', r; end if;
end $$;

-- Auszug von Bob: Zeile weg, Wohnung wieder leer, Anna bleibt
select move_out_resident((select id from building_residents((select v::uuid from t4 where k='bld')) where display_name = 'Bob'));
do $$ begin
  if (select count(*) from building_residents((select v::uuid from t4 where k='bld'))) <> 1 then raise exception 'FAIL: Auszug'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000a3',false);
do $$ begin
  if (select count(*) from residents) <> 0 then raise exception 'FAIL: Bob noch verbunden'; end if;
end $$;

reset role;
\echo PHASE 4: ALLE TESTS BESTANDEN
