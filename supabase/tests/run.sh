#!/bin/sh
# Lokaler Testlauf gegen Postgres 16: frische DB, Stubs, alle Migrationen, Tests.
set -e
DB="${PGDATABASE:-hauvi_test}"
dropdb --if-exists "$DB"; createdb "$DB"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f supabase/tests/stub_supabase.sql
for f in supabase/migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
for f in supabase/tests/rls_*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
