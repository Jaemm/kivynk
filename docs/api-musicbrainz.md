# MusicBrainz sync API

## `POST /api/sync/musicbrainz`

Admin-only endpoint that previews or imports release groups for an artist with a saved MusicBrainz ID.

### Headers

- `Content-Type: application/json`
- `x-admin-key: <ADMIN_API_KEY>`

### Request

```json
{ "artistSlug": "ive", "commit": false }
```

Use `commit: false` (or omit it) to preview. Set `commit: true` only after review; duplicate artist/title/date rows are ignored.

### Response

```json
{
  "data": [{
    "title": "Example Album",
    "date": "2025-03-19",
    "type": "Album release",
    "sourceUrl": "https://musicbrainz.org/release-group/<id>"
  }],
  "committed": false
}
```
