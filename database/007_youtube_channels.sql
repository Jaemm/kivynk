ALTER TABLE artists ADD COLUMN IF NOT EXISTS youtube_channel_id TEXT;

CREATE INDEX IF NOT EXISTS artists_youtube_channel_id_idx ON artists (youtube_channel_id);

UPDATE artists SET youtube_channel_id = CASE slug
  WHEN '2ne1' THEN 'UCnsQjCVzmEd-YvlQZbo6zCg'
  WHEN 'akmu' THEN 'UCIcXK1CI8URMIqNO_1cehiQ'
  WHEN 'babymonster' THEN 'UCqwUnggBBct-AY2lAdI88jQ'
  WHEN 'bigbang' THEN 'UCzw-C7fNfs018R1FzIKnlaA'
  WHEN 'blackpink' THEN 'UCOmHUn--16B90oW2L6FRR3A'
  WHEN 'exo' THEN 'UCzCedBCSSltI1TFd3bKyN6g'
  WHEN 'girls-generation' THEN 'UCPENYtHg4Xhmm6oX8zaQA7Q'
  WHEN 'itzy' THEN 'UCDhM2k2Cua-JdobAh5moMFg'
  WHEN 'nct' THEN 'UCwgtORdDtUKhpjE1VBv6XfA'
  WHEN 'nct-127' THEN 'UCk2E0dbAyEJWnrN2bbQOcbg'
  WHEN 'nct-dream' THEN 'UCXURHJRGr4-EB3l87kcbElw'
  WHEN 'nizi-u' THEN 'UCHp2q2i85qt_9nn2H7AvGOw'
  WHEN 'red-velvet' THEN 'UCk9GmdlDTBfgGRb7vXeRMoQ'
  WHEN 'shinee' THEN 'UCyPwRgc3gQGqhk6RoGS50Ug'
  WHEN 'stray-kids' THEN 'UC9rMiEjNaCSsebs31MRDCRA'
  WHEN 'treasure' THEN 'UCx9hXYOCvUYwrprEqe4ZQHA'
  WHEN 'twice' THEN 'UCzgxx_DM2Dcb9Y1spb9mUJA'
  WHEN 'winner' THEN 'UCayQxFAoFCvGariuQCtHRGQ'
  WHEN 'xdinary-heroes' THEN 'UCO9GhtdQcCRf67GIdSQ0HNQ'
  WHEN 'ive' THEN 'UC-Fnix71vRP64WXeo0ikd0Q'
  WHEN 'nmixx' THEN 'UCnUAyD4t2LkvW68YrDh7fDg'
  WHEN 'boynextdoor' THEN 'UChhKBlh_wvspTh5n4mL0b5g'
  WHEN 'le-sserafim' THEN 'UCs-QBT4qkj_YiQw1ZntDO3g'
  WHEN 'day6' THEN 'UCp-pqXsizklX3ZHvLxXyhxw'
  WHEN 'txt' THEN 'UCtiObj3CsEAdNU6ZPWDsddQ'
  WHEN 'aespa' THEN 'UC9GtSLeksfK4yuJ_g1lgQbg'
  WHEN 'woodz' THEN 'UCaMhpehN8xNWkVJB3ZQY0qQ'
  WHEN 'riize' THEN 'UCdVD0MsYecQaIE5Ru-pOIQQ'
  ELSE youtube_channel_id
END
WHERE youtube_channel_id IS NULL OR slug IN ('ive', 'nmixx', 'boynextdoor', 'le-sserafim', 'day6', 'txt', 'aespa', 'woodz', 'riize');
