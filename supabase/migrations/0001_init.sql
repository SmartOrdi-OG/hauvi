-- HAUVI · Phase 0 · Grundschema
-- Rollen: Verwaltung/Hausmeister (org_members) und Bewohner (residents).
-- Registrierung NUR über die Verwaltung: Einladung mit Einmal-Code (E-Mail oder befristeter QR im Büro).
-- Regeln aus SmartOrdi-Erfahrung: RLS auf jeder Tabelle; SECURITY DEFINER-Funktionen mit festem
-- search_path und NICHT für anon ausführbar.

-- ─── Stammdaten ──────────────────────────────────────────────────────────
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.org_members (
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'hausmeister')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table public.buildings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  street text not null,
  zip text not null,
  city text not null,
  stiegen int not null default 1 check (stiegen between 1 and 50),
  created_at timestamptz not null default now()
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  stiege int not null default 1,
  top text not null,                      -- z. B. "7", "1a", "Geschäftslokal"
  created_at timestamptz not null default now(),
  unique (building_id, stiege, top)
);

create table public.residents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  display_name text not null,
  language text not null default 'de'
    check (language in ('de','ar','tr','bs','en','ro','pl','uk','fa')),
  status text not null default 'active' check (status in ('active', 'moved_out')),
  created_at timestamptz not null default now(),
  unique (user_id, unit_id)
);

-- Einladung: nur der SHA-256-Hash des Codes wird gespeichert.
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  method text not null check (method in ('email', 'office_qr')),
  email text,                              -- nur bei method = 'email'
  code_hash text not null unique,
  expires_at timestamptz not null,         -- E-Mail: z. B. 14 Tage · Büro-QR: 15 Minuten
  used_at timestamptz,
  used_by uuid references auth.users(id),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (method <> 'email' or email is not null)
);

-- ─── Aushänge ────────────────────────────────────────────────────────────
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  type text not null check (type in ('maintenance', 'cleaning', 'info', 'urgent')),
  title text not null,                     -- Original (Deutsch)
  body text not null,
  event_at timestamptz,                    -- Datum/Uhrzeit des Ereignisses (optional)
  publish_at timestamptz not null default now(),  -- Planung der Veröffentlichung
  stiegen int[],                           -- null = ganzes Haus
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.notice_translations (
  notice_id uuid not null references public.notices(id) on delete cascade,
  language text not null,
  title text not null,
  body text not null,
  primary key (notice_id, language)
);

create table public.notice_reads (
  notice_id uuid not null references public.notices(id) on delete cascade,
  resident_id uuid not null references public.residents(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (notice_id, resident_id)
);

-- ─── Meldungen ───────────────────────────────────────────────────────────
create table public.contractors (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  trade text not null,                     -- Gewerk
  phone text,
  created_at timestamptz not null default now()
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,   -- null = Allgemeinbereich
  location text,                           -- z. B. "Keller"
  category text not null check (category in
    ('water', 'electricity', 'door_lock', 'elevator', 'heating', 'cleaning', 'other')),
  description text not null,
  urgent boolean not null default false,
  public boolean not null default false,   -- "Für alle Bewohner als Arbeit im Haus zeigen"
  status text not null default 'open' check (status in ('open', 'in_progress', 'done')),
  priority int not null default 2 check (priority between 1 and 3),
  contractor_id uuid references public.contractors(id) on delete set null,
  scheduled_at timestamptz,
  expected_done_at timestamptz,
  reported_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.ticket_photos (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  storage_path text not null,              -- privater Bucket "ticket-photos"
  created_at timestamptz not null default now()
);

create table public.ticket_updates (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  status text check (status in ('open', 'in_progress', 'done')),
  note text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.ticket_update_translations (
  update_id uuid not null references public.ticket_updates(id) on delete cascade,
  language text not null,
  note text not null,
  primary key (update_id, language)
);

-- ─── Kontakt & Push ──────────────────────────────────────────────────────
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  kind text not null check (kind in ('hausmeister', 'verwaltung', 'notdienst')),
  name text not null,
  phone text,
  email text,
  hours text,
  show_phone boolean not null default false,  -- Hausmeister entscheidet selbst (DSGVO)
  created_at timestamptz not null default now()
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  keys jsonb not null,
  created_at timestamptz not null default now()
);

-- ─── Hilfsfunktionen (für RLS) ───────────────────────────────────────────
create function public.is_org_staff(p_org uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.org_members m where m.org_id = p_org and m.user_id = auth.uid())
$$;

create function public.is_building_staff(p_building uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.buildings b join public.org_members m on m.org_id = b.org_id
    where b.id = p_building and m.user_id = auth.uid())
$$;

create function public.is_building_resident(p_building uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.residents r join public.units u on u.id = r.unit_id
    where u.building_id = p_building and r.user_id = auth.uid() and r.status = 'active')
$$;

create function public.my_unit_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select r.unit_id from public.residents r where r.user_id = auth.uid() and r.status = 'active'
$$;

-- Einmal-Code einlösen → Bewohner-Konto auf der Wohnung aktivieren.
create function public.redeem_invite(p_code text, p_display_name text, p_language text default 'de')
returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_invite public.invites;
  v_resident_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_invite from public.invites
  where code_hash = encode(extensions.digest(upper(trim(p_code)), 'sha256'), 'hex')
    and used_at is null and expires_at > now()
  for update;

  if not found then
    raise exception 'invalid_or_expired_code';
  end if;

  insert into public.residents (user_id, unit_id, display_name, language)
  values (auth.uid(), v_invite.unit_id, p_display_name, p_language)
  on conflict (user_id, unit_id) do update set status = 'active'
  returning id into v_resident_id;

  update public.invites set used_at = now(), used_by = auth.uid() where id = v_invite.id;
  return v_resident_id;
end $$;

revoke all on function public.is_org_staff(uuid), public.is_building_staff(uuid),
  public.is_building_resident(uuid), public.my_unit_ids(),
  public.redeem_invite(text, text, text) from public, anon;
grant execute on function public.is_org_staff(uuid), public.is_building_staff(uuid),
  public.is_building_resident(uuid), public.my_unit_ids(),
  public.redeem_invite(text, text, text) to authenticated;

-- ─── RLS ─────────────────────────────────────────────────────────────────
alter table public.organizations enable row level security;
alter table public.org_members enable row level security;
alter table public.buildings enable row level security;
alter table public.units enable row level security;
alter table public.residents enable row level security;
alter table public.invites enable row level security;
alter table public.notices enable row level security;
alter table public.notice_translations enable row level security;
alter table public.notice_reads enable row level security;
alter table public.contractors enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_photos enable row level security;
alter table public.ticket_updates enable row level security;
alter table public.ticket_update_translations enable row level security;
alter table public.contacts enable row level security;
alter table public.push_subscriptions enable row level security;

-- Verwaltung: alles innerhalb der eigenen Organisation
create policy org_staff_read on public.organizations for select to authenticated
  using (public.is_org_staff(id));
create policy members_read on public.org_members for select to authenticated
  using (public.is_org_staff(org_id));
create policy buildings_staff on public.buildings for all to authenticated
  using (public.is_org_staff(org_id)) with check (public.is_org_staff(org_id));
create policy units_staff on public.units for all to authenticated
  using (public.is_building_staff(building_id)) with check (public.is_building_staff(building_id));
create policy invites_staff on public.invites for all to authenticated
  using (public.is_building_staff((select u.building_id from public.units u where u.id = unit_id)))
  with check (public.is_building_staff((select u.building_id from public.units u where u.id = unit_id)));
create policy residents_staff on public.residents for all to authenticated
  using (public.is_building_staff((select u.building_id from public.units u where u.id = unit_id)))
  with check (public.is_building_staff((select u.building_id from public.units u where u.id = unit_id)));
create policy notices_staff on public.notices for all to authenticated
  using (public.is_building_staff(building_id)) with check (public.is_building_staff(building_id));
create policy notice_tr_staff on public.notice_translations for all to authenticated
  using (public.is_building_staff((select n.building_id from public.notices n where n.id = notice_id)))
  with check (public.is_building_staff((select n.building_id from public.notices n where n.id = notice_id)));
create policy notice_reads_staff on public.notice_reads for select to authenticated
  using (public.is_building_staff((select n.building_id from public.notices n where n.id = notice_id)));
create policy contractors_staff on public.contractors for all to authenticated
  using (public.is_org_staff(org_id)) with check (public.is_org_staff(org_id));
create policy tickets_staff on public.tickets for all to authenticated
  using (public.is_building_staff(building_id)) with check (public.is_building_staff(building_id));
create policy ticket_photos_staff on public.ticket_photos for all to authenticated
  using (public.is_building_staff((select t.building_id from public.tickets t where t.id = ticket_id)))
  with check (public.is_building_staff((select t.building_id from public.tickets t where t.id = ticket_id)));
create policy ticket_updates_staff on public.ticket_updates for all to authenticated
  using (public.is_building_staff((select t.building_id from public.tickets t where t.id = ticket_id)))
  with check (public.is_building_staff((select t.building_id from public.tickets t where t.id = ticket_id)));
create policy ticket_update_tr_staff on public.ticket_update_translations for all to authenticated
  using (public.is_building_staff((select t.building_id from public.ticket_updates up
    join public.tickets t on t.id = up.ticket_id where up.id = update_id)));
create policy contacts_staff on public.contacts for all to authenticated
  using (public.is_building_staff(building_id)) with check (public.is_building_staff(building_id));

-- Bewohner: nur das eigene Haus / die eigene Wohnung
create policy buildings_resident on public.buildings for select to authenticated
  using (public.is_building_resident(id));
create policy units_resident on public.units for select to authenticated
  using (id in (select public.my_unit_ids()));
create policy residents_self on public.residents for select to authenticated
  using (user_id = auth.uid());
create policy residents_self_update on public.residents for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notices_resident on public.notices for select to authenticated
  using (
    public.is_building_resident(building_id) and publish_at <= now()
    and (stiegen is null or exists (
      select 1 from public.units u where u.id in (select public.my_unit_ids())
        and u.building_id = notices.building_id and u.stiege = any (notices.stiegen)))
  );
create policy notice_tr_resident on public.notice_translations for select to authenticated
  using (exists (select 1 from public.notices n where n.id = notice_id));  -- erbt notices-RLS
create policy notice_reads_resident on public.notice_reads for all to authenticated
  using (resident_id in (select r.id from public.residents r where r.user_id = auth.uid()))
  with check (resident_id in (select r.id from public.residents r where r.user_id = auth.uid()));
create policy tickets_resident_read on public.tickets for select to authenticated
  using (
    public.is_building_resident(building_id)
    and (public or reported_by = auth.uid() or unit_id in (select public.my_unit_ids()))
  );
create policy tickets_resident_insert on public.tickets for insert to authenticated
  with check (
    reported_by = auth.uid() and public.is_building_resident(building_id)
    and (unit_id is null or unit_id in (select public.my_unit_ids()))
    and status = 'open' and contractor_id is null
  );
create policy ticket_photos_resident on public.ticket_photos for select to authenticated
  using (exists (select 1 from public.tickets t where t.id = ticket_id));  -- erbt tickets-RLS
create policy ticket_photos_resident_insert on public.ticket_photos for insert to authenticated
  with check (exists (select 1 from public.tickets t where t.id = ticket_id and t.reported_by = auth.uid()));
create policy ticket_updates_resident on public.ticket_updates for select to authenticated
  using (exists (select 1 from public.tickets t where t.id = ticket_id));  -- erbt tickets-RLS
create policy ticket_update_tr_resident on public.ticket_update_translations for select to authenticated
  using (exists (select 1 from public.ticket_updates up where up.id = update_id));
create policy contacts_resident on public.contacts for select to authenticated
  using (public.is_building_resident(building_id));
create policy push_self on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
