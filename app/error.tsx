'use client';

import { useEffect } from 'react';
import { Button } from '@heroui/react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-screen place-items-center px-5 py-16"><div className="apple-card w-full max-w-md p-8 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-danger-100 text-2xl text-danger">!</div><h1 className="mt-5 text-2xl font-black">Something went wrong</h1><p className="mt-2 text-sm text-default-500">The page could not be loaded. Please try again.</p><Button className="mt-6 w-full bg-primary text-white" onPress={() => reset()}>Try again</Button></div></main>;
}
