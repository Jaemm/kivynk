# iTunes Search prototype

## `GET /api/sync/itunes?q=IVE`

Admin-only proxy for Apple’s iTunes Search API. It searches album metadata without an Apple Music subscription or Developer Token and returns a reviewable preview.

Required header:

```text
x-admin-key: <ADMIN_API_KEY>
```

The response includes album title, artist, release date, Apple URL, and artwork URL. Store only reviewed metadata and keep the Apple source link and attribution requirements in mind.
