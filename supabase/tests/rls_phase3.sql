-- Automatische Tests Phase 3 (Meldungen, Fotos, Arbeiten im Haus). Eigene Daten.
\set ON_ERROR_STOP 1
insert into auth.users values
  ('00000000-0000-0000-0000-0000000000f1'),  -- Admin
  ('00000000-0000-0000-0000-0000000000f2'),  -- Bewohner Top 1
  ('00000000-0000-0000-0000-0000000000f3');  -- Nachbar Top 2

create temp table t3(k text primary key, v text);
grant all on t3 to authenticated;
set role authenticated;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f1',false);
insert into t3 select 'org', create_organization('HV Phase3')::text;
insert into t3 select 'bld', create_building((select v::uuid from t3 where k='org'),'Haus P3','Gasse 3','4020','Linz',1,2)::text;
insert into t3 select 'c1', code from create_invite((select id from units where building_id=(select v::uuid from t3 where k='bld') and top='1'),'office_qr');
insert into t3 select 'c2', code from create_invite((select id from units where building_id=(select v::uuid from t3 where k='bld') and top='2'),'office_qr');

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f3',false);
select redeem_invite((select v from t3 where k='c2'),'Nachbar','de');

-- Bewohner meldet einen Schaden in seiner Wohnung
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f2',false);
select redeem_invite((select v from t3 where k='c1'),'Melder','ar');
insert into t3 select 'unit1', id::text from units;  -- sieht nur seine Wohnung
insert into tickets (building_id, unit_id, category, description, urgent)
  values ((select v::uuid from t3 where k='bld'), (select v::uuid from t3 where k='unit1'), 'water', 'Wasserhahn tropft', true);
insert into t3 select 'tk', id::text from tickets;
do $$ begin
  if (select reported_by from tickets) <> '00000000-0000-0000-0000-0000000000f2' then raise exception 'FAIL: reported_by default'; end if;
  if (select count(*) from ticket_updates where status='open') <> 1 then raise exception 'FAIL: Verlauf beim Anlegen'; end if;
  -- darf nicht selbst öffentlich melden
  begin
    insert into tickets (building_id, category, description, public) values ((select v::uuid from t3 where k='bld'),'elevator','Lift steht', true);
    raise exception 'FAIL: Bewohner konnte öffentlich melden';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
  -- darf Status nicht ändern
  update tickets set status = 'done';
  if (select status from tickets) <> 'open' then raise exception 'FAIL: Bewohner konnte Status ändern'; end if;
  -- Foto: Pfad muss zur eigenen Meldung passen
  insert into storage.objects (bucket_id, name) values ('ticket-photos', (select v from t3 where k='tk') || '/a.jpg');
  insert into ticket_photos (ticket_id, storage_path) values ((select v::uuid from t3 where k='tk'), (select v from t3 where k='tk') || '/a.jpg');
  begin
    insert into storage.objects (bucket_id, name) values ('ticket-photos', '00000000-0000-0000-0000-000000000099/x.jpg');
    raise exception 'FAIL: Upload in fremden Ordner';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
  begin
    insert into ticket_photos (ticket_id, storage_path) values ((select v::uuid from t3 where k='tk'), 'anderer/pfad.jpg');
    raise exception 'FAIL: falscher Foto-Pfad akzeptiert';
  exception when others then if sqlerrm like 'FAIL%' then raise; end if; end;
end $$;

-- Admin: macht die Meldung öffentlich, plant Termin, setzt Status → Verlauf
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f1',false);
update tickets set public = true, status = 'in_progress', scheduled_at = now() + interval '1 day' where id = (select v::uuid from t3 where k='tk');
insert into ticket_updates (ticket_id, note) values ((select v::uuid from t3 where k='tk'), 'Installateur kommt morgen');
do $$ begin
  if (select count(*) from ticket_updates where ticket_id = (select v::uuid from t3 where k='tk')) <> 3 then raise exception 'FAIL: Verlauf (open, in_progress, Notiz)'; end if;
  if (select count(*) from storage.objects where bucket_id='ticket-photos') <> 1 then raise exception 'FAIL: Admin sieht Foto'; end if;
end $$;

-- Nachbar: sieht die Arbeit im Haus, aber weder Melder, Wohnung, Fotos noch Verlauf
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f3',false);
do $$ begin
  if (select count(*) from tickets) <> 0 then raise exception 'FAIL: Nachbar sieht fremde Meldung direkt'; end if;
  if (select count(*) from ticket_photos) <> 0 or (select count(*) from storage.objects) <> 0 then raise exception 'FAIL: Nachbar sieht Fotos'; end if;
  if (select count(*) from ticket_updates) <> 0 then raise exception 'FAIL: Nachbar sieht Verlauf'; end if;
  if (select count(*) from building_works((select v::uuid from t3 where k='bld'))) <> 1 then raise exception 'FAIL: Arbeiten im Haus fehlen'; end if;
  if (select status from building_works((select v::uuid from t3 where k='bld'))) <> 'in_progress' then raise exception 'FAIL: Status in building_works'; end if;
end $$;

-- Melder: sieht eigene Meldung inkl. Verlauf und Foto
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-0000000000f2',false);
do $$ begin
  if (select count(*) from ticket_updates) <> 3 then raise exception 'FAIL: Melder sieht Verlauf'; end if;
  if (select count(*) from storage.objects) <> 1 then raise exception 'FAIL: Melder sieht sein Foto'; end if;
  begin
    delete from storage.objects;
    if (select count(*) from storage.objects) <> 1 then raise exception 'FAIL: Melder konnte Foto löschen'; end if;
  end;
end $$;

reset role;
\echo PHASE 3: ALLE TESTS BESTANDEN
