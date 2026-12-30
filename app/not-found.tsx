import Link from 'next/link';

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center px-5 py-16"><div className="apple-card w-full max-w-md p-8 text-center"><div className="text-7xl font-black tracking-tighter text-primary">404</div><h1 className="mt-4 text-2xl font-black">Page not found</h1><p className="mt-2 text-sm text-default-500">This comeback note could not be found. Try one of the main sections below.</p><div className="mt-6 grid gap-3 sm:grid-cols-3"><Link href="/" className="button button--md button--primary rounded-xl bg-primary px-4 py-2 font-bold text-white">Home</Link><Link href="/schedule" className="button button--md rounded-xl border border-divider bg-white px-4 py-2 font-bold">Schedule</Link><Link href="/artists" className="button button--md rounded-xl border border-divider bg-white px-4 py-2 font-bold">Artists</Link></div></div></main>;
}
