# HAUVI – Stand & To-do

Stand: 02.12.2026 (Phase 2 gemergt, Phase 3 als PR offen) · Live: https://hauvi.vercel.app · Plan & Entscheidungen: [`docs/plan.md`](docs/plan.md)

Regeln: jede Änderung über Branch + PR, Merge nur nach OK des Owners. Keine Secrets committen.
Datenbank-Änderungen nur als neue Datei in `supabase/migrations/` + Test in `supabase/tests/`.

## Infrastruktur
- [x] Name HAUVI, Markencheck (TMview) – hauvi.at war am 01.12. frei
- [x] Repo `SmartOrdi-OG/hauvi` (vorübergehend **public**, weil Vercel Hobby keine privaten Org-Repos baut)
- [x] Supabase `hauvi` – Org „SmartOrdi OG“, Frankfurt, Free · 17 Tabellen, alle mit RLS · Migrationen 0001–0003 ausgeführt
- [x] Vercel `hauvi` (Team Ahmad, Hobby) · Env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (Production)
- [x] Supabase Auth: Site URL `https://hauvi.vercel.app`, Redirect `https://hauvi.vercel.app/**`
- [x] Farbpalette Indigo + Dark Mode
- [ ] Domain hauvi.at (+ .eu/.app) auf SmartOrdi OG buchen
- [ ] Resend (API-Key als Supabase-Secret `RESEND_API_KEY`, Absender-Domain)
- [ ] Vor dem ersten Kunden: Repo wieder privat, Vercel Pro, Supabase Pro (Backups), getrennte Dev-/Prod-Projekte

## Phase 0 · Grundgerüst ✅ (PR #1, #2)
- [x] React 19 + Vite + TypeScript + PWA, 9 Sprachen (RTL für AR/FA)
- [x] Schema `0001_init.sql`, Rechte `0002_grants.sql`

## Phase 1 · Verwaltung ✅ (PR #3, #4, #5)
- [x] Login/Registrierung Verwaltung (E-Mail + Passwort) – `/admin/login`
- [x] Organisation anlegen – `/admin`
- [x] Neues Gebäude mit automatischer Verteilung auf Stiegen (Screen 1) – `/admin/buildings/new`
- [x] Wohnungen: Tabs pro Stiege, Status, Umbenennen, natürliche Sortierung (Screen 2) – `/admin/buildings/:id`
- [x] Einladung per E-Mail-Code (14 Tage) oder Büro-QR (15 Min.) (Screen 8)
- [x] Sicherheit: Code nur als Hash, max. 5 Versuche/Stunde, SQL-Tests `supabase/tests/run.sh`
- [ ] 2FA für Verwaltung
- [ ] Einladungs-Code automatisch per E-Mail senden (wartet auf Resend)

## Phase 2 · Bewohner + Aushänge ✅ Code (PR #8) – Supabase-Schritte offen
- [x] Migration `0004_phase2_residents.sql` + Tests `rls_phase2.sql`:
  Bewohner kann `unit_id`/`status` nicht mehr ändern (nur Name + Sprache über `update_my_profile`),
  Hausmeister-Telefon/E-Mail nur mit `show_phone` (`building_contacts`), „Gelesen“ nur für sichtbare Aushänge,
  Lesequote `notice_stats`
- [x] Bewohner-Login per E-Mail-Code (ohne Passwort) – `/app/login`
- [x] Konto aktivieren mit Einladungs-Code, Name, Zustimmung (Screen 9) – `/activate`
- [x] Start Bewohner mit Neu-Markierung (Screen 3) – `/app`
- [x] Neuer Aushang + Stiegen + geplante Veröffentlichung (Screen 7) – `/admin/buildings/:id/notices/new`
- [x] Aushang lesen, „Gelesen“, „In den Kalender“, Lesequote für die Verwaltung (Screen 11)
- [x] Kontakt & Notdienst, Verwaltung pflegt Kontakte (Screen 12) – `/app/contact`, `/admin/buildings/:id/contacts`
- [x] **Notfall-Button**: Notrufe AT (122/133/144/128/112) + Notdienst des Hauses – `/app/emergency`
- [x] **„Wer zahlt was?“** in 9 Sprachen – `/app/rights` (**Entwurf, vor Pilot juristisch prüfen**)
- [x] Bewohner-Oberfläche in allen 9 Sprachen (Aushänge selbst vorerst nur Deutsch)
- [ ] **Supabase:** `0004` im SQL-Editor ausführen
- [ ] **Supabase Auth → Email Templates:** „Magic Link“ mit `{{ .Token }}` (Code statt Link); „Confirm signup“ zusätzlich `{{ .Token }}` (Link für Verwaltung bleibt)
- [ ] Push (VAPID-Keys) + E-Mail-Benachrichtigung (Resend) – verschoben, brauchen Schlüssel

## Phase 3 · Meldungen 🔄 Code fertig (PR), Supabase-Schritte offen
- [x] Migration `0005_phase3_tickets.sql` + Tests `rls_phase3.sql`:
  Bewohner melden immer privat (nur Verwaltung setzt „für alle“), Nachbarn sehen Arbeiten im Haus nur über
  `building_works` (ohne Melder, Wohnung, Fotos), Verlauf automatisch per Trigger, privater Bucket `ticket-photos`
- [x] Neue Meldung von Hausmeister **und** Bewohner, bis 3 Fotos, verkleinert + ohne GPS/EXIF (Screen 4) – `/app/report`, `/admin/buildings/:id/tickets/new`
- [x] Meldungen-Liste mit Filter, dringend zuerst (Screen 5) – `/admin/buildings/:id/tickets`
- [x] Detail: Status, Priorität, Handwerker, Termin, „für alle“, Nachricht an Bewohner, Verlauf (Screen 6)
- [x] Handwerker verwalten – `/admin/contractors`
- [x] Arbeit-Detail + Meine Meldungen + Arbeiten im Haus für Bewohner (Screen 10) – `/app/reports`, `/app/works/:id`
- [x] **Supabase:** `0004` + `0005` ausgeführt (02.12.)
- [ ] Benachrichtigung bei Statusänderung (braucht Push) · Übersetzung der Verwaltungs-Notizen (verschoben)

## Bewohner-Daten (02.12.)
- [x] Verwaltung sieht pro Wohnung Name, E-Mail, Telefon, Sprache (`building_residents`, Migration `0006`)
- [x] Telefon freiwillig bei der Aktivierung, später änderbar auf der Startseite (`set_my_phone`)
- [x] Auszug: „Ausgezogen“ löscht Verknüpfung + persönliche Daten (`move_out_resident`)
- [x] QR-Code in der App scannen (Aktivierung)
- [ ] Datenschutzerklärung: Telefonnummer + Weitergabe an die Hausverwaltung erwähnen

## Phase 4 · Echttest
- [ ] Datenschutzerklärung, AVV, AGB
- [ ] „Wer zahlt was?“ juristisch prüfen lassen (`src/content/rights.ts`)
- [ ] Ein echtes Haus für einen Monat

## Bewusst verschoben
- Automatische Übersetzung der Aushänge (Tabellen dafür existieren schon) – bald nach V1, Woonig bietet das schon
- Handwerker-Link ohne Konto
- Zusatz-Features: mehrere Häuser pro Verwaltung (UI), Waschküche buchen, Hausordnung/Dokumente, Umfragen, Monatsbericht

## Wettbewerb (Recherche 02.12.)
casavi (ab 219 €/Monat), iDWELL (Wien), Woonig (Übersetzung 125+ Sprachen), hausify (gratis bis 10 Einheiten), Unitify, etg24 – alle für das Verwaltungsbüro gebaut.
Unser Fokus: **Hausmeister zuerst**, Lesequote als Nachweis, Registrierung nur übers Büro, PWA ohne Store-Updates, Notfall-Button, „Wer zahlt was?“, österreichisch (Stiege/Top), klarer öffentlicher Preis. Nicht über den niedrigsten Preis konkurrieren.

## Lokal entwickeln
```bash
npm install
cp .env.example .env.local   # Supabase-URL + Publishable Key
npm run dev                  # App
npm test                     # Vitest
sh supabase/tests/run.sh     # SQL-Tests gegen lokales Postgres 16
```
