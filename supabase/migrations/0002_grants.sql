-- Projekt wurde mit "Grant API access to new tables automatically" = AUS angelegt.
-- Deshalb explizite Rechte: nur "authenticated" bekommt Tabellenzugriff, RLS entscheidet über die Zeilen.
-- "anon" bekommt KEINEN Zugriff auf Tabellen.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
