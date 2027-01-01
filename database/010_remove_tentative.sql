-- Tentative is no longer an application state. Keep the enum value for
-- backwards-compatible database migrations, but normalize existing records.
UPDATE events
SET status = 'confirmed'
WHERE status = 'tentative';
