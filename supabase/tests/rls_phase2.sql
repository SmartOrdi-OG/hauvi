-- Automatische Tests Phase 2 (läuft nach rls_phase1.sql in derselben DB, eigene Daten).
\set ON_ERROR_STOP 1
insert into auth.users values
  ('00000000-0000-0000-0000-0000000000e1'),  -- Admin
  ('00000000-0000-0000-0000-0000000000e2'),  -- Bewohner Stiege 1
  ('00000000-0000-0000-0000-0000000000e3'),  -- Bewohner Stiege 2
  ('00000000-0000-0000-0000-0000000000e4');  -- Fremder (kein Bewohner)

create temp table t2(k text primary key, v text);
grant all on t2 to authenticated;
set role authenticated;

-- Admin: Haus mit 4 Wohnungen / 2 Stiegen, Einladungen für Top 1 (Stiege 1) und Top 3 (Stiege 2)
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
insert into t2 select 'org', create_organization('HV Phase2')::text;
insert into t2 select 'bld', create_building((select v::uuid from t2 where k='org'),'Haus P2','Weg 2','4020','Linz',2,4)::text;
insert into t2 select 'c1', code from create_invite((select id from units where building_id=(select v::uuid from t2 where k='bld') and top='1'),'office_qr');
insert into t2 select 'c3', code from create_invite((select id from units where building_id=(select v::uuid from t2 where k='bld') and top='3'),'office_qr');
insert into contacts (building_id, kind, name, phone, email, hours, show_phone) values
  ((select v::uuid from t2 where k='bld'),'hausmeister','Herr Huber','+43 660 1111111','huber@example.at','Mo–Fr 7–12',false),
  ((select v::uuid from t2 where k='bld'),'notdienst','Installateur-Notdienst','+43 732 222222',null,'24h',false);
-- Aushänge: ganzes Haus, nur Stiege 2, geplant (morgen)
insert into notices (building_id, type, title, body) values ((select v::uuid from t2 where k='bld'),'info','Für alle','Text');
insert into notices (building_id, type, title, body, stiegen) values ((select v::uuid from t2 where k='bld'),'cleaning','Nur Stiege 2','Text','{2}');
insert into notices (building_id, type, title, body, publish_at) values ((select v::uuid from t2 where k='bld'),'maintenance','Geplant','Text', now() + interval '1 day');
insert into t2 select 'hidden', id::text from notices where title='Geplant';
insert into t2 select 'st2', id::text from notices where title='Nur Stiege 2';
do $$ begin
  if (select created_by from notices where title='Für alle') <> '00000000-0000-0000-0000-0000000000e1' then raise exception 'FAIL: created_by default'; end if;
end $$;

-- Bewohner Stiege 1 aktiviert sich
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e2',false);
select redeem_invite((select v from t2 where k='c1'),'Anna','tr');
do $$ declare v_other uuid; begin
  -- sieht nur veröffentlichte Aushänge seiner Stiege
  if (select string_agg(title, ',' order by title) from notices) <> 'Für alle' then raise exception 'FAIL: sichtbare Aushänge Stiege 1: %', (select string_agg(title, ',') from notices); end if;

  -- 1a: unit_id darf nicht mehr geändert werden (Update betrifft 0 Zeilen)
  select id into v_other from units limit 1;  -- sieht nur die eigene Wohnung
  update residents set status = 'moved_out';
  if exists (select 1 from residents where status <> 'active') then raise exception 'FAIL: Bewohner konnte eigene Zeile ändern'; end if;
  perform update_my_profile('Anna K.','ar');
  if (select language from residents) <> 'ar' or (select display_name from residents) <> 'Anna K.' then raise exception 'FAIL: update_my_profile'; end if;
  begin perform update_my_profile('Anna','xx'); raise exception 'FAIL: ungültige Sprache akzeptiert';
  exception when others then if sqlerrm <> 'invalid_language' then raise; end if; end;

  -- 1b: Kontakte direkt nicht lesbar, Funktion versteckt Hausmeister-Telefon
  if (select count(*) from contacts) <> 0 then raise exception 'FAIL: contacts direkt lesbar'; end if;
  if (select count(*) from building_contacts((select v::uuid from t2 where k='bld'))) <> 2 then raise exception 'FAIL: building_contacts Anzahl'; end if;
  if (select phone from building_contacts((select v::uuid from t2 where k='bld')) where kind='hausmeister') is not null then raise exception 'FAIL: Hausmeister-Telefon sichtbar'; end if;
  if (select email from building_contacts((select v::uuid from t2 where k='bld')) where kind='hausmeister') is not null then raise exception 'FAIL: Hausmeister-E-Mail sichtbar'; end if;
  if (select phone from building_contacts((select v::uuid from t2 where k='bld')) where kind='notdienst') is null then raise exception 'FAIL: Notdienst-Telefon fehlt'; end if;

  -- 1c: Gelesen nur für sichtbare Aushänge
  insert into notice_reads (notice_id, resident_id) select n.id, r.id from notices n, residents r where n.title='Für alle';
  begin
    insert into notice_reads (notice_id, resident_id) select (select v::uuid from t2 where k='hidden'), id from residents;
    raise exception 'FAIL: Gelesen für geplanten Aushang möglich';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
  begin
    insert into notice_reads (notice_id, resident_id) select (select v::uuid from t2 where k='st2'), id from residents;
    raise exception 'FAIL: Gelesen für fremde Stiege möglich';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
  -- Lesequote darf ein Bewohner nicht sehen
  if (select count(*) from notice_stats((select v::uuid from t2 where k='bld'))) <> 0 then raise exception 'FAIL: Bewohner sieht Lesequote'; end if;
end $$;

-- Bewohner Stiege 2
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e3',false);
select redeem_invite((select v from t2 where k='c3'),'Omar','ar');
do $$ begin
  if (select string_agg(title, ',' order by title) from notices) <> 'Für alle,Nur Stiege 2' then raise exception 'FAIL: sichtbare Aushänge Stiege 2'; end if;
end $$;

-- Fremder sieht nichts
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e4',false);
do $$ begin
  if (select count(*) from notices) <> 0 then raise exception 'FAIL: Fremder sieht Aushänge'; end if;
  if (select count(*) from building_contacts((select v::uuid from t2 where k='bld'))) <> 0 then raise exception 'FAIL: Fremder sieht Kontakte'; end if;
end $$;

-- Admin: Lesequote und volle Kontakte
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000e1',false);
do $$ declare s record; begin
  select * into s from notice_stats((select v::uuid from t2 where k='bld')) where notice_id = (select id from notices where title='Für alle');
  if s.reads <> 1 or s.recipients <> 2 then raise exception 'FAIL: Lesequote Für alle = %/%', s.reads, s.recipients; end if;
  select * into s from notice_stats((select v::uuid from t2 where k='bld')) where notice_id = (select id from notices where title='Nur Stiege 2');
  if s.reads <> 0 or s.recipients <> 1 then raise exception 'FAIL: Lesequote Stiege 2 = %/%', s.reads, s.recipients; end if;
  if (select count(*) from contacts where phone is not null) <> 2 then raise exception 'FAIL: Admin sieht volle Kontakte'; end if;
end $$;

reset role;
\echo PHASE 2: ALLE TESTS BESTANDEN
