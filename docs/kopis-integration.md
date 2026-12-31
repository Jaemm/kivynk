# KOPIS integration

COMEBACK NOTE caches public performance listings from the KOPIS Open API. The
official `pblprfr` endpoint returns XML and requires a service key. KOPIS limits
the date window to 31 days and the page size to 100, so the sync route splits a
larger range into 31-day requests before upserting by `kopis_id`.

## Configuration

Add the key issued by KOPIS to `.env.local`:

```env
KOPIS_API_KEY=your_service_key
```

Never expose this key in client code. The server route is:

- `GET /api/kopis/events?from=YYYY-MM-DD&to=YYYY-MM-DD` — read cached events.
- `POST /api/kopis/events?from=YYYY-MM-DD&to=YYYY-MM-DD` — synchronize events. Requires `x-admin-key` and `KOPIS_API_KEY`.

The home section is labeled `Concerts & fan events`. The public feed only
returns `Concert` or `Fan event` records whose title contains a registered
artist name, so theatre and unrelated popular-music listings do not appear.
KOPIS public performance records are classified as `Fan event` when the title contains terms such as
`fan meeting`, `fan concert`, `fancon`, `팬미팅`, or `팬콘서트`; this is a title
heuristic, not a private fan-club calendar. Private membership, raffle, or
benefit schedules still need manual event entry.
