-- HAUVI · Phase 3 · Meldungen (Tickets), Fotos, Arbeiten im Haus
-- 1) Datenschutz-Fixes aus 0001  2) Verlauf automatisch  3) Privater Foto-Bucket

-- ─── 1a) Bewohner durfte eigene Meldung selbst „für alle“ sichtbar machen ───────
-- Jetzt: Bewohner melden immer privat; nur die Verwaltung entscheidet über „öffentlich“.
alter table public.tickets alter column reported_by set default auth.uid();
alter table public.tickets add constraint tickets_description_len check (length(trim(description)) between 3 and 2000);
alter table public.tickets add constraint tickets_location_len check (location is null or length(location) <= 120);

drop policy tickets_resident_insert on public.tickets;
create policy tickets_resident_insert on public.tickets for insert to authenticated
  with check (
    reported_by = auth.uid() and public.is_building_resident(building_id)
    and (unit_id is null or unit_id in (select public.my_unit_ids()))
    and status = 'open' and contractor_id is null and public = false and priority = 2
    and scheduled_at is null and expected_done_at is null
  );

-- ─── 1b) Öffentliche Meldungen zeigten Melder + Wohnung + Fotos allen Bewohnern ──
-- Jetzt: Bewohner sehen direkt nur Meldungen ihrer Wohnung bzw. eigene.
-- „Arbeiten im Haus“ gibt es nur über building_works() – ohne Melder, Wohnung, Fotos.
drop policy tickets_resident_read on public.tickets;
create policy tickets_resident_read on public.tickets for select to authenticated
  using (reported_by = auth.uid() or unit_id in (select public.my_unit_ids()));

create function public.building_works(p_building uuid)
returns table (id uuid, category text, location text, description text, status text,
               scheduled_at timestamptz, expected_done_at timestamptz, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select t.id, t.category, t.location, t.description, t.status, t.scheduled_at, t.expected_done_at, t.created_at
  from public.tickets t
  where t.building_id = p_building and t.public
    and (t.status <> 'done' or t.created_at > now() - interval '14 days')
    and (public.is_building_resident(p_building) or public.is_building_staff(p_building))
  order by (t.status = 'done'), t.created_at desc
$$;

-- ─── 2) Verlauf: jede neue Meldung und jede Statusänderung landet in ticket_updates ─
alter table public.ticket_updates alter column created_by set default auth.uid();
alter table public.ticket_updates add constraint ticket_updates_note_len check (note is null or length(note) <= 2000);

create function public.tickets_log_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.ticket_updates (ticket_id, status, created_by) values (new.id, new.status, coalesce(auth.uid(), new.reported_by));
  elsif new.status is distinct from old.status then
    insert into public.ticket_updates (ticket_id, status, created_by) values (new.id, new.status, coalesce(auth.uid(), new.reported_by));
  end if;
  return new;
end $$;
create trigger tickets_log_status after insert or update of status on public.tickets
  for each row execute function public.tickets_log_status();

-- Fotos: Pfad muss mit der Ticket-ID beginnen; Bewohner sehen nur Fotos ihrer eigenen Meldungen (erbt tickets-RLS).
drop policy ticket_photos_resident_insert on public.ticket_photos;
create policy ticket_photos_resident_insert on public.ticket_photos for insert to authenticated
  with check (
    storage_path like ticket_id::text || '/%'
    and exists (select 1 from public.tickets t where t.id = ticket_id and t.reported_by = auth.uid())
  );

-- ─── 3) Privater Bucket „ticket-photos“ (max. 5 MB, nur JPEG/WebP) ─────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ticket-photos', 'ticket-photos', false, 5242880, array['image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Hochladen: Melder in den Ordner seiner Meldung, Verwaltung in Meldungen ihrer Häuser.
create policy ticket_photos_upload on storage.objects for insert to authenticated
  with check (
    bucket_id = 'ticket-photos'
    and exists (select 1 from public.tickets t
      where t.id::text = (storage.foldername(name))[1]
        and (t.reported_by = auth.uid() or public.is_building_staff(t.building_id)))
  );
-- Ansehen: wer die Meldung sehen darf (Bewohner: eigene/Wohnung; Verwaltung: ihre Häuser).
create policy ticket_photos_read on storage.objects for select to authenticated
  using (
    bucket_id = 'ticket-photos'
    and exists (select 1 from public.tickets t where t.id::text = (storage.foldername(name))[1])
  );
-- Löschen: nur Verwaltung.
create policy ticket_photos_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'ticket-photos'
    and exists (select 1 from public.tickets t
      where t.id::text = (storage.foldername(name))[1] and public.is_building_staff(t.building_id))
  );

-- ─── Rechte ─────────────────────────────────────────────────────────────────────
revoke all on function public.building_works(uuid), public.tickets_log_status() from public, anon;
grant execute on function public.building_works(uuid) to authenticated;
