type TimezoneComparisonProps = { date: string; startsAtUtc?: string | null };

const format = (value: Date, timeZone: string) => new Intl.DateTimeFormat('en-US', { timeZone, dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(value);

export function TimezoneComparison({ date, startsAtUtc }: TimezoneComparisonProps) {
  if (!startsAtUtc) return <div className="mt-4 rounded-xl bg-white/70 p-3 text-xs text-default-500"><p className="font-bold text-default-700">Date-only release</p><p className="mt-1">KST: {date} · UTC: {date}</p></div>;
  const value = new Date(startsAtUtc);
  return <div className="mt-4 rounded-xl bg-white/70 p-3 text-xs text-default-500"><p className="font-bold text-default-700">Time zone comparison</p><div className="mt-1 grid gap-1"><span>KST: {format(value, 'Asia/Seoul')}</span><span>UTC: {format(value, 'UTC')}</span></div></div>;
}
