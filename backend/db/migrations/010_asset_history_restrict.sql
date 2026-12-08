-- Forward-only migration 010: Change FKs referencing assets from CASCADE to RESTRICT so asset history can never be wiped (Step 7 fix)

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT cl.relname AS tbl, c.conname, a.attname AS col
    FROM pg_constraint c
    JOIN pg_class cl ON cl.oid = c.conrelid
    JOIN pg_class cr ON cr.oid = c.confrelid
    JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
    WHERE c.contype = 'f'
      AND pg_table_is_visible(cl.oid)
      AND pg_table_is_visible(cr.oid)
      AND cr.relname = 'assets'
      AND cl.relname IN ('asset_assignments', 'asset_maintenance', 'asset_disposals', 'asset_events', 'asset_requests')
      AND c.confdeltype <> 'r'
  LOOP
    EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', r.tbl, r.conname);
    EXECUTE format(
      'ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES assets(id) ON DELETE RESTRICT',
      r.tbl,
      r.conname,
      r.col
    );
  END LOOP;
END $$;