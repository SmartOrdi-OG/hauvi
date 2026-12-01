-- HAUVI · Phase 1 · Verwaltung: Organisation, Gebäude, Wohnungen, Einladungen
-- Alle Funktionen: SECURITY DEFINER mit leerem search_path, nur für "authenticated".

-- Code-Format: 8 Zeichen aus einem Alphabet ohne verwechselbare Zeichen (kein 0/O, 1/I/L).
-- Angezeigt als XXXX-XXXX; vor dem Hashen werden Bindestriche/Leerzeichen entfernt.
create function public.normalize_code(p text) returns text
language sql immutable set search_path = '' as $$
  select upper(regexp_replace(coalesce(p, ''), '[^A-Za-z0-9]', '', 'g'))
$$;

-- Versuche beim Einlösen (Schutz gegen Durchprobieren). Kein Zugriff per API.
create table public.redeem_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempted_at timestamptz not null default now()
);
create index redeem_attempts_user_time on public.redeem_attempts (user_id, attempted_at);
alter table public.redeem_attempts enable row level security;

-- ─── Organisation anlegen (Ersteller wird Admin) ──────────────────────────
create function public.create_organization(p_name text) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare v_org uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'name_required'; end if;
  insert into public.organizations (name) values (trim(p_name)) returning id into v_org;
  insert into public.org_members (org_id, user_id, role) values (v_org, auth.uid(), 'admin');
  return v_org;
end $$;

-- ─── Gebäude + Wohnungen (Screen 1) ───────────────────────────────────────
-- Verteilt p_units Wohnungen fortlaufend auf p_stiegen Stiegen:
-- 24 Wohnungen / 2 Stiegen → Stiege 1: Top 1–12, Stiege 2: Top 13–24.
create function public.create_building(
  p_org uuid, p_name text, p_street text, p_zip text, p_city text,
  p_stiegen int, p_units int
) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_building uuid;
  v_per int;
  v_top int := 1;
  s int;
  i int;
begin
  if not public.is_org_staff(p_org) then raise exception 'forbidden'; end if;
  if p_stiegen < 1 or p_stiegen > 50 then raise exception 'invalid_stiegen'; end if;
  if p_units < 1 or p_units > 2000 then raise exception 'invalid_units'; end if;

  insert into public.buildings (org_id, name, street, zip, city, stiegen)
  values (p_org, trim(p_name), trim(p_street), trim(p_zip), trim(p_city), p_stiegen)
  returning id into v_building;

  for s in 1..p_stiegen loop
    -- gleichmäßig verteilen, Rest auf die ersten Stiegen
    v_per := p_units / p_stiegen + case when s <= p_units % p_stiegen then 1 else 0 end;
    for i in 1..v_per loop
      insert into public.units (building_id, stiege, top) values (v_building, s, v_top::text);
      v_top := v_top + 1;
    end loop;
  end loop;

  return v_building;
end $$;

-- ─── Einladung erstellen (Screen 8) ───────────────────────────────────────
-- Gibt den Klartext-Code EINMAL zurück; gespeichert wird nur der Hash.
-- E-Mail: 14 Tage gültig (Versand folgt später über Resend) · Büro-QR: 15 Minuten.
-- Ältere offene Einladungen derselben Wohnung und Methode werden ungültig.
create function public.create_invite(p_unit uuid, p_method text, p_email text default null)
returns table (code text, expires_at timestamptz)
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- 32 Zeichen (ohne 0, O, 1, I)
  v_bytes bytea;
  v_raw text := '';
  v_expires timestamptz;
  i int;
begin
  if not public.is_building_staff((select u.building_id from public.units u where u.id = p_unit)) then
    raise exception 'forbidden';
  end if;
  if p_method not in ('email', 'office_qr') then raise exception 'invalid_method'; end if;
  if p_method = 'email' and (p_email is null or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid_email';
  end if;

  v_bytes := extensions.gen_random_bytes(8);
  for i in 0..7 loop
    v_raw := v_raw || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
  end loop;

  v_expires := now() + case when p_method = 'email' then interval '14 days' else interval '15 minutes' end;

  update public.invites inv set expires_at = now()
  where inv.unit_id = p_unit and inv.method = p_method and inv.used_at is null and inv.expires_at > now();

  insert into public.invites (unit_id, method, email, code_hash, expires_at, created_by)
  values (p_unit, p_method, case when p_method = 'email' then lower(trim(p_email)) end,
          encode(extensions.digest(v_raw, 'sha256'), 'hex'), v_expires, auth.uid());

  return query select substr(v_raw, 1, 4) || '-' || substr(v_raw, 5, 4), v_expires;
end $$;

-- ─── Einlösen: neue Version mit Normalisierung + max. 5 Versuche pro Stunde ─
-- Bei falschem Code: Rückgabe NULL (kein Fehler), damit der Versuch gezählt bleibt.
drop function public.redeem_invite(text, text, text);
create function public.redeem_invite(p_code text, p_display_name text, p_language text default 'de')
returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_invite public.invites;
  v_resident_id uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;

  if (select count(*) from public.redeem_attempts
      where user_id = auth.uid() and attempted_at > now() - interval '1 hour') >= 5 then
    raise exception 'too_many_attempts';
  end if;
  insert into public.redeem_attempts (user_id) values (auth.uid());

  select * into v_invite from public.invites
  where code_hash = encode(extensions.digest(public.normalize_code(p_code), 'sha256'), 'hex')
    and used_at is null and expires_at > now()
  for update;

  if not found then
    return null;
  end if;

  insert into public.residents (user_id, unit_id, display_name, language)
  values (auth.uid(), v_invite.unit_id, trim(p_display_name), p_language)
  on conflict (user_id, unit_id) do update set status = 'active', language = excluded.language
  returning id into v_resident_id;

  update public.invites set used_at = now(), used_by = auth.uid() where id = v_invite.id;
  return v_resident_id;
end $$;

-- ─── Rechte ─────────────────────────────────────────────────────────────────────────
revoke all on function public.normalize_code(text), public.create_organization(text),
  public.create_building(uuid, text, text, text, text, int, int),
  public.create_invite(uuid, text, text),
  public.redeem_invite(text, text, text) from public, anon;
grant execute on function public.normalize_code(text), public.create_organization(text),
  public.create_building(uuid, text, text, text, text, int, int),
  public.create_invite(uuid, text, text),
  public.redeem_invite(text, text, text) to authenticated;
