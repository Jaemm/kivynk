INSERT INTO artists (slug, name, genre, color_gradient)
VALUES
  ('ive', 'IVE', 'Girl group', 'from-violet-500 to-rose-400'),
  ('nmixx', 'NMIXX', 'Girl group', 'from-emerald-400 to-cyan-500'),
  ('boynextdoor', 'BOYNEXTDOOR', 'Boy group', 'from-sky-400 to-orange-400'),
  ('le-sserafim', 'LE SSERAFIM', 'Girl group', 'from-rose-500 to-slate-900'),
  ('day6', 'DAY6', 'Band', 'from-amber-400 to-slate-800'),
  ('txt', 'TXT', 'Boy group', 'from-blue-500 to-violet-500'),
  ('aespa', 'aespa', 'Girl group', 'from-cyan-400 to-fuchsia-500'),
  ('woodz', 'WOODZ', 'Solo', 'from-emerald-900 to-amber-500'),
  ('riize', 'RIIZE', 'Boy group', 'from-orange-400 to-blue-500')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, genre = EXCLUDED.genre, color_gradient = EXCLUDED.color_gradient, updated_at = NOW();

INSERT INTO events (artist_id, title, event_type, event_date, source_timezone, timezone_mode, status, tone)
SELECT artists.id, seed.title, seed.event_type, seed.event_date::date, 'Asia/Seoul', 'date', 'confirmed', seed.tone
FROM (VALUES
  ('ive', 'AFTERGLOW', 'EP release', '2025-03-19', 'purple'),
  ('nmixx', 'Fe3O4: FORWARD', 'Album release', '2025-03-03', 'green'),
  ('boynextdoor', 'I LOVE YOU Today', 'Single release', '2025-03-07', 'blue'),
  ('le-sserafim', 'HOT', 'Mini album', '2025-03-12', 'pink'),
  ('day6', 'FOREVER', 'Concert', '2025-03-15', 'blue'),
  ('txt', 'The Star Chapter', 'Full album', '2025-03-21', 'blue'),
  ('aespa', 'Whiplash : Remixes', 'Single release', '2025-03-24', 'purple'),
  ('woodz', 'Drowning', 'Concert', '2025-03-27', 'green'),
  ('riize', 'ODYSSEY', 'Mini album', '2025-03-29', 'pink')
) AS seed(slug, title, event_type, event_date, tone)
JOIN artists ON artists.slug = seed.slug
WHERE NOT EXISTS (SELECT 1 FROM events existing WHERE existing.artist_id = artists.id AND existing.title = seed.title AND existing.event_date = seed.event_date::date);
