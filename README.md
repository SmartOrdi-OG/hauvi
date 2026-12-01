# HAUVI

**Haus · Verwaltung · Info** – Gebäude-App für Hausverwaltung, Hausmeister und Bewohner (SmartOrdi OG).

- Aushänge werden automatisch in die Sprache jedes Bewohners übersetzt (DE + AR, TR, BKS, EN, RO, PL, UK, FA).
- Meldungen (Hausmeister **und** Bewohner) mit Status, Fotos und Handwerker.
- Registrierung **nur über die Verwaltung**: Einmal-Code per E-Mail oder befristeter QR-Code im Büro (15 Min.).
- Web-Dashboard für die Verwaltung, PWA für Bewohner; iOS/Android später.

## Stack
React 19 + Vite + TypeScript · Supabase (EU) · Vercel · PWA (vite-plugin-pwa)

## Lokal starten
```bash
npm install
cp .env.example .env.local   # Supabase-URL + Anon-Key eintragen
npm run dev
```

## Datenbank
`supabase/migrations/0001_init.sql` – Tabellen, RLS, `redeem_invite()`.
Lokal gegen Postgres 16 getestet (Einladung einlösen, Code nur einmal gültig, Bewohner sieht nur sein Haus, geplante Aushänge erst ab `publish_at`).

## Plan
Phasen 0–4, siehe `docs/plan.md`.
