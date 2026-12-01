# HAUVI – Umsetzungsplan (Stand 01.12.2026)

Aktueller Stand und offene Aufgaben: [`TODO.md`](../TODO.md).

Umfang Version 1: die 12 Screens aus Design v1 mit den beschlossenen Verbesserungen
+ 4 Zusatz-Features (Meldung durch Bewohner, Einmal-Code pro Bewohner, Push + E-Mail, Web-Dashboard).
Alles andere erst, wenn Version 1 in einem echten Haus läuft.

| Phase | Inhalt | Screens | Fertig wenn |
|---|---|---|---|
| 0 · Setup | Repo, Supabase (EU), Schema + RLS, Login | – | Login + Daten speichern geht |
| 1 · Verwaltung | Gebäude, Wohnungen, Einladung per E-Mail oder Büro-QR (15 Min.), Web-Dashboard | 1, 2, 8 | Verwaltung lädt Bewohner ein, Code funktioniert |
| 2 · Bewohner + Aushänge | Konto per Code aktivieren, Start, Aushang mit Planung, Lesequote, Kontakt, Push/E-Mail | 3, 7, 9, 11, 12 | Bewohner liest Aushang (vorerst auf Deutsch) |
| 3 · Meldungen | Meldung von Hausmeister + Bewohner, Liste, Detail, Handwerker zuweisen | 4, 5, 6, 10 | Meldung läuft von offen bis erledigt |
| 4 · Echttest | Datenschutz, AVV, AGB; ein echtes Haus für einen Monat | – | – |

## Beschlossen (01.12.2026)
- Kein QR-Code an der Haustür. Kein Meldezettel-Upload.
- Übersetzung der Aushänge: **verschoben**. Wenn sie kommt: automatisch ohne Prüfung, Hinweis „Automatische Übersetzung – maßgeblich ist der deutsche Text“ + „Original anzeigen“.
- E-Mail-Versand: Resend (später, mit Domain).
- Kein mehrsprachiges PDF. Handwerker-Link ohne Konto: später.
- Kunde = Hausverwaltung; Bewohner kostenlos. Preis: später.

## Offen
- Anzeige der Kontaktdaten: `contacts.show_phone` muss beim Lesen für Bewohner beachtet werden (View oder Edge Function in Phase 2).
- Einladung per E-Mail senden: Edge Function mit Resend (Code wird schon als Hash gespeichert, `create_invite()` existiert).
