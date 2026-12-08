-- Forward-only migration 007: Ensure a fresh real DB starts without demo company/departments/office rows,
-- while leaving any existing user-created or edited data untouched. Future migrations insert no demo rows.

DELETE FROM company_settings
WHERE id = 1
  AND version = 1
  AND updated_by IS NULL
  AND name = 'Northwind Technologies Pvt. Ltd.'
  AND overview = ''
  AND mission = '';

DELETE FROM offices
WHERE id = 'OFF-1'
  AND version = 1
  AND sample = TRUE
  AND name = 'Head office'
  AND NOT EXISTS (SELECT 1 FROM user_offices WHERE office_id = 'OFF-1')
  AND NOT EXISTS (SELECT 1 FROM attendance_sessions WHERE place_ref = 'head');

DELETE FROM departments
WHERE code IN ('ENG', 'SAL', 'OPS', 'SUP', 'FIN', 'HR', 'IT')
  AND version = 1
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.department = departments.code);
