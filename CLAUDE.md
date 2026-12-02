# HAUVI – Hinweise für Claude (und Claude Code)

Produkt von SmartOrdi OG (Linz). Owner: Abdelrhman; Mitgründer: Ahmad.
Stand & offene Punkte: `TODO.md` · Plan und Entscheidungen: `docs/plan.md`.

## Regeln
- Arbeiten nur auf einem Branch + Pull Request. Merge ist ohne extra OK erlaubt, solange nur Owner und Ahmad am Projekt arbeiten (Entscheidung 02.12.2026) – aber nur, wenn alle Checks grün sind. Kein Force-Push, keine Branches löschen.
- Keine Secrets committen (`.env*` ist ignoriert). Nur der Supabase-*Publishable*-Key darf ins Frontend.
- Vor jedem PR müssen lokal grün sein (CI prüft dasselbe):
  ```bash
  npx tsc -b && npm test && npm run build
  sh supabase/tests/run.sh   # SQL/RLS-Tests gegen lokales Postgres 16
  ```
- Datenbank-Änderungen **nur** als neue Datei `supabase/migrations/000N_*.sql` (alte nie ändern) **plus** Tests in `supabase/tests/rls_*.sql`.
  Migrationen führt der Owner im Supabase-SQL-Editor aus – im PR erwähnen.

## Sicherheit (nicht aufweichen)
- Jede neue Tabelle: RLS an. `SECURITY DEFINER` nur mit `set search_path = ''`, `revoke … from public, anon`, `grant … to authenticated`.
- Bewohner melden immer privat; „für alle sichtbar“ setzt nur die Verwaltung. Nachbarn sehen Arbeiten nur über `building_works()` (ohne Melder, Wohnung, Fotos).
- Hausmeister-Telefon/E-Mail nur mit `show_phone` – Bewohner lesen Kontakte nur über `building_contacts()`, nie direkt.
- Bewohner ändern an sich nur Name + Sprache (`update_my_profile`), nie `unit_id`/`status`.
- Einladungs-Codes nur als Hash; `redeem_invite` mit Limit 5 Versuche/Stunde.
- Fotos: privater Bucket `ticket-photos`, Pfad `<ticket_id>/…`, vor dem Upload verkleinern + EXIF/GPS entfernen (`src/lib/image.ts`).
- Bewohnerdaten minimal halten (DSGVO): kein Meldezettel, Übersetzung ohne Personendaten.

## Code
- React 19 + Vite + TypeScript (strict) + Supabase. Keine neuen Abhängigkeiten ohne Grund.
- UI-Texte für Bewohner: `src/i18n/strings.ts` (+ `strings-tickets.ts`), Deutsch ist Quelle, **alle 9 Sprachen** pflegen (Test prüft das). RTL für Arabisch und Farsi.
- Verwaltungs-Oberfläche: nur Deutsch.
- „Wer zahlt was?“ (`src/content/rights.ts`) ist ein juristischer Entwurf – Inhalt nur nach Rücksprache ändern.
