-- HAUVI · Phase 2 · Bewohner + Aushänge
-- 1) Sicherheitslücken aus 0001 schließen  2) Aushänge/Lesequote  3) Kontakte ohne versteckte Telefonnummern

-- ─── 1a) Bewohner durfte die eigene Zeile komplett ändern (auch unit_id!) ──────
-- Jetzt: nur Name und Sprache, über eine Funktion.
drop policy residents_self_update on public.residents;

create function public.update_my_profile(p_display_name text, p_language text)
returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if length(trim(coalesce(p_display_name, ''))) < 1 then raise exception 'name_required'; end if;
  if p_language not in ('de','ar','tr','bs','en','ro','pl','uk','fa') then raise exception 'invalid_language'; end if;
  update public.residents set display_name = trim(p_display_name), language = p_language
  where user_id = auth.uid();
end $$;

-- ─── 1b) Telefonnummer des Hausmeisters kam auch bei show_phone = false an ────
-- Bewohner lesen Kontakte nur noch über diese Funktion. Hausmeister: Telefon/E-Mail nur mit Freigabe.
drop policy contacts_resident on public.contacts;

create function public.building_contacts(p_building uuid)
returns table (id uuid, kind text, name text, phone text, email text, hours text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.kind, c.name,
         case when c.kind <> 'hausmeister' or c.show_phone then c.phone end,
         case when c.kind <> 'hausmeister' or c.show_phone then c.email end,
         c.hours
  from public.contacts c
  where c.building_id = p_building
    and (public.is_building_resident(p_building) or public.is_building_staff(p_building))
  order by case c.kind when 'notdienst' then 0 when 'hausmeister' then 1 else 2 end, c.name
$$;

-- ─── 1c) „Gelesen“ nur für Aushänge, die man auch sehen darf; kein Löschen/Ändern ─
drop policy notice_reads_resident on public.notice_reads;
create policy notice_reads_resident_read on public.notice_reads for select to authenticated
  using (resident_id in (select r.id from public.residents r where r.user_id = auth.uid()));
create policy notice_reads_resident_insert on public.notice_reads for insert to authenticated
  with check (
    resident_id in (select r.id from public.residents r where r.user_id = auth.uid() and r.status = 'active')
    and exists (select 1 from public.notices n where n.id = notice_id)  -- erbt notices-RLS (veröffentlicht, richtige Stiege)
  );

-- ─── 2) Aushänge ───────────────────────────────────────────────────────────────
alter table public.notices alter column created_by set default auth.uid();
alter table public.notices add constraint notices_title_len check (length(trim(title)) between 2 and 140);
alter table public.notices add constraint notices_body_len check (length(trim(body)) between 1 and 5000);

-- Lesequote pro Aushang: gelesen / Empfänger (aktive Bewohner der betroffenen Stiegen).
create function public.notice_stats(p_building uuid)
returns table (notice_id uuid, reads int, recipients int)
language sql stable security definer set search_path = '' as $$
  select n.id,
    (select count(*)::int from public.notice_reads nr
       join public.residents r on r.id = nr.resident_id and r.status = 'active'
       join public.units u on u.id = r.unit_id
       where nr.notice_id = n.id and u.building_id = n.building_id
         and (n.stiegen is null or u.stiege = any (n.stiegen))),
    (select count(*)::int from public.residents r join public.units u on u.id = r.unit_id
       where u.building_id = n.building_id and r.status = 'active'
         and (n.stiegen is null or u.stiege = any (n.stiegen)))
  from public.notices n
  where n.building_id = p_building and public.is_building_staff(p_building)
$$;

-- ─── Rechte ───────────────────────────────────────────────────────────────────
revoke all on function public.update_my_profile(text, text), public.building_contacts(uuid),
  public.notice_stats(uuid) from public, anon;
grant execute on function public.update_my_profile(text, text), public.building_contacts(uuid),
  public.notice_stats(uuid) to authenticated;
