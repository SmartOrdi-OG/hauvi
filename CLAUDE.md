# HAUVI – Hinweise für Claude

- Produkt von SmartOrdi OG (Linz). Owner: Abdelrhman; Mitgründer: Ahmad.
- Plan und Entscheidungen: `docs/plan.md`.
- Nichts pushen/mergen ohne OK des Owners. Kein Force-Push, keine Branches löschen.
- Keine Secrets committen (`.env*` ist ignoriert).
- Jede neue Tabelle: RLS an. SECURITY DEFINER nur mit `set search_path = ''` und ohne `anon`-Execute.
- Bewohnerdaten minimal halten (DSGVO): kein Meldezettel, Codes nur als Hash, Übersetzung ohne Personendaten.
- UI-Texte: Deutsch ist Quelle; RTL für Arabisch und Farsi.
