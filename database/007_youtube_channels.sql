ALTER TABLE artists ADD COLUMN IF NOT EXISTS youtube_channel_id TEXT;

CREATE INDEX IF NOT EXISTS artists_youtube_channel_id_idx ON artists (youtube_channel_id);

UPDATE artists SET youtube_channel_id = CASE slug
  WHEN 'ive' THEN 'UC-Fnix71vRP64WXeo0ikd0Q'
  WHEN 'nmixx' THEN 'UCnUAyD4t2LkvW68YrDh7fDg'
  WHEN 'boynextdoor' THEN 'UChhKBlh_wvspTh5n4mL0b5g'
  WHEN 'le-sserafim' THEN 'UCs-QBT4qkj_YiQw1ZntDO3g'
  WHEN 'day6' THEN 'UCp-pqXsizklX3ZHvLxXyhxw'
  WHEN 'txt' THEN 'UCtiObj3CsEAdNU6ZPWDsddQ'
  WHEN 'aespa' THEN 'UC9GtSLeksF4yuJ_g1lgQbg'
  WHEN 'woodz' THEN 'UCaMhpehN8xNWkVJB3ZQY0qQ'
  WHEN 'riize' THEN 'UCdVD0MsYecQaIE5Ru-pOIQQ'
  ELSE youtube_channel_id
END
WHERE slug IN ('ive', 'nmixx', 'boynextdoor', 'le-sserafim', 'day6', 'txt', 'aespa', 'woodz', 'riize');
