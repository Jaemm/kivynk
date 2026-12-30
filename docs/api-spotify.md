# Spotify sync API

## `GET /api/sync/spotify?q=IVE`

Admin-only artist search using Spotify's server-to-server Client Credentials flow.

## `GET /api/sync/spotify?artistId=<spotify-id>`

Returns album and single metadata including `release_date` and its precision. The result is a preview; events are not written automatically until reviewed by an administrator.

Required environment variables:

```env
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```
