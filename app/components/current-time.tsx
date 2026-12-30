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

  return <div className="flex min-w-[174px] items-center justify-center whitespace-nowrap rounded-full border border-black/5 bg-white/75 px-3 py-1.5 text-[10px] font-bold tabular-nums tracking-wide text-default-500 shadow-sm backdrop-blur-md"><span>UTC {now ? formatTime(now, 'UTC') : '--:--:--'}</span><span className="mx-1.5 text-default-300">|</span><span>KST {now ? formatTime(now, 'Asia/Seoul') : '--:--:--'}</span></div>;
}
