# Events API

## `GET /api/events`

Returns public K-pop release and concert events from the local PostgreSQL database.

### Query parameters

All parameters are optional:

- `from`: inclusive ISO date, for example `2025-03-01`
- `to`: inclusive ISO date, for example `2025-03-31`
- `artist`: artist slug, for example `ive`

### Success response

```json
{
  "data": [
    {
      "id": "uuid",
      "artist_slug": "ive",
      "artist": "IVE",
      "genre": "Girl group",
      "title": "AFTERGLOW",
      "type": "EP release",
      "date": "2025-03-19",
      "starts_at_utc": null,
      "source_timezone": "Asia/Seoul",
      "timezone_mode": "date",
      "status": "confirmed",
      "source_url": null,
      "tone": "purple"
    }
  ]
}
```

### Error response

Database failures return HTTP `500` with `{ "error": "Unable to load events." }`.
