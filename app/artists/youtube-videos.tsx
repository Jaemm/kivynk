'use client';

import { useEffect, useState } from 'react';

type YouTubeVideo = { videoId: string; title: string; channelTitle: string; thumbnailUrl: string | null; watchUrl: string };

export function YouTubeVideos({ artist }: { artist: string }) {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);

  useEffect(() => {
    fetch(`/api/youtube/videos?artist=${encodeURIComponent(artist)}`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { data?: YouTubeVideo[] }) => setVideos(payload.data ?? []))
      .catch(() => setVideos([]));
  }, [artist]);

  if (!videos.length) return null;

  return <section className="mt-10"><div className="mb-5 flex items-end justify-between gap-3"><div><h2 className="section-title text-3xl">Latest videos</h2><p className="mt-2 text-sm text-default-500">Official YouTube uploads for {artist}.</p></div><span className="text-xs font-bold text-default-400">YouTube</span></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.map((video) => <a className="overflow-hidden rounded-2xl border border-black/5 bg-[#f5f5f7] transition hover:-translate-y-1 hover:shadow-lg" href={video.watchUrl} target="_blank" rel="noreferrer" key={video.videoId}>{video.thumbnailUrl ? <img className="aspect-video w-full object-cover" src={video.thumbnailUrl} alt="" /> : <div className="aspect-video bg-black" />}<div className="p-4"><h3 className="line-clamp-2 text-sm font-black">{video.title}</h3><p className="mt-2 text-xs text-default-500">{video.channelTitle}</p></div></a>)}</div></section>;
}
