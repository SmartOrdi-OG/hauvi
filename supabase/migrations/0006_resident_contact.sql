-- HAUVI · Bewohner-Daten für die Verwaltung + Auszug
-- 1) Telefonnummer (freiwillig), vom Bewohner selbst gepflegt
-- 2) Verwaltung sieht Name, E-Mail, Telefon, Sprache der aktiven Bewohner ihrer Häuser
-- 3) Auszug: Verknüpfung und persönliche Daten werden gelöscht (DSGVO, Datenminimierung)

-- ─── 1) Telefon ────────────────────────────────────────────────────────────────
alter table public.residents add column phone text
  constraint residents_phone_format check (phone is null or phone ~ '^\+?[0-9 ()/-]{6,20}$');

create function public.set_my_phone(p_phone text)
returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v text := nullif(trim(coalesce(p_phone, '')), '');
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if v is not null and v !~ '^\+?[0-9 ()/-]{6,20}$' then raise exception 'invalid_phone'; end if;
  update public.residents set phone = v where user_id = auth.uid() and status = 'active';
end $$;

-- ─── 2) Bewohnerliste für die Verwaltung (E-Mail kommt aus auth.users) ──────────
create function public.building_residents(p_building uuid)
returns table (id uuid, unit_id uuid, display_name text, email text, phone text, language text, since timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.unit_id, r.display_name, au.email::text, r.phone, r.language, r.created_at
  from public.residents r
  join public.units u on u.id = r.unit_id
  join auth.users au on au.id = r.user_id
  where u.building_id = p_building and r.status = 'active'
    and public.is_building_staff(p_building)
  order by u.stiege, r.display_name
$$;

-- ─── 3) Auszug ─────────────────────────────────────────────────────────────────
-- Löscht die Zeile (Name, Telefon, Sprache); Lesebestätigungen gehen per cascade mit.
-- Meldungen bleiben als Vorgang des Hauses erhalten. Das Login-Konto selbst bleibt, ist aber mit keiner Wohnung mehr verbunden.
create function public.move_out_resident(p_resident uuid)
returns void
language plpgsql volatile security definer set search_path = '' as $$
declare v_building uuid;
begin
  select u.building_id into v_building
  from public.residents r join public.units u on u.id = r.unit_id
  where r.id = p_resident;
  if v_building is null or not public.is_building_staff(v_building) then raise exception 'not_allowed'; end if;
  delete from public.residents where id = p_resident;
end $$;

revoke all on function public.set_my_phone(text), public.building_residents(uuid), public.move_out_resident(uuid) from public, anon;
grant execute on function public.set_my_phone(text), public.building_residents(uuid), public.move_out_resident(uuid) to authenticated;
