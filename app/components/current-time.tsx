'use client';

import { useEffect, useState } from 'react';

const formatTime = (value: Date, timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(value);

export function CurrentTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = (timeZone: string) => now ? formatTime(now, timeZone) : '--:--:--';

  return (
    <div className="current-time" aria-label="Current time">
      <div className="current-time-header">
        <span className="current-time-dot" aria-hidden="true" />
        <span>LIVE</span>
      </div>
      <div className="current-time-row">
        <span className="current-time-zone current-time-zone-utc">UTC</span>
        <strong>{time('UTC')}</strong>
      </div>
      <div className="current-time-row">
        <span className="current-time-zone current-time-zone-kst">KST</span>
        <strong>{time('Asia/Seoul')}</strong>
      </div>
    </div>
  );
}
