# HAUVI – Stand & To-do

Stand: 02.12.2026 · Live: https://hauvi.vercel.app · Plan & Entscheidungen: [`docs/plan.md`](docs/plan.md)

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

## Phase 2 · Bewohner + Aushänge ⏭ als Nächstes
- [ ] Bewohner-Login per E-Mail-Code (ohne Passwort)
- [ ] Konto aktivieren mit Einladungs-Code (Screen 9) – `redeem_invite()` existiert schon
- [ ] Start Bewohner (Screen 3)
- [ ] Neuer Aushang + geplante Veröffentlichung (Screen 7)
- [ ] Aushang lesen, „Gelesen“, Lesequote für die Verwaltung (Screen 11)
- [ ] Kontakt & Notdienst, Telefonnummer nur wenn `show_phone` (Screen 12)
- [ ] **Notfall-Button** auf der Startseite: Wasser/Gas/Lift steckt → direkt anrufen, kein Ticket (neu 02.12.)
- [ ] **„Wer zahlt was?“**: feste Seite in der Sprache des Bewohners zu MRG/WEG – Reparaturen, Ausmalen, Kosten (neu 02.12.)
- [ ] Push + E-Mail-Benachrichtigung

## Phase 3 · Meldungen
- [ ] Neue Meldung von Hausmeister **und** Bewohner, Fotos ohne GPS-Daten (Screen 4)
- [ ] Meldungen-Liste + Detail + Handwerker zuweisen (Screen 5, 6)
- [ ] Arbeit-Detail für Bewohner (Screen 10)

## Phase 4 · Echttest
- [ ] Datenschutzerklärung, AVV, AGB
- [ ] Ein echtes Haus für einen Monat

## Bewusst verschoben
- Automatische Übersetzung der Aushänge (Tabellen dafür existieren schon) – bald nach V1, Woonig bietet das schon
- Handwerker-Link ohne Konto
- Zusatz-Features: mehrere Häuser pro Verwaltung (UI), Waschküche buchen, Hausordnung/Dokumente, Umfragen, Auszug, Monatsbericht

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
