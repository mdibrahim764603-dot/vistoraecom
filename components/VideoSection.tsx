'use client';
import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';

interface VideoItem { title: string; youtubeId: string; active: boolean; }
interface Config { enabled: boolean; videos: VideoItem[]; }

function SingleVideo({ video }: { video: VideoItem }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative w-full aspect-video bg-[#0a0a0a] overflow-hidden group">
      {playing ? (
        <iframe
          src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={video.title || 'Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      ) : (
        <>
          <img
            src={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`}
            alt={video.title || 'Video thumbnail'}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={e => {
              (e.target as HTMLImageElement).src =
                `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/55 group-hover:from-black/15 group-hover:to-black/45 transition-all duration-500" />

          <button
            onClick={() => setPlaying(true)}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4"
            aria-label="Play video"
          >
            <span className="relative flex items-center justify-center">
              <span className="absolute w-24 h-24 rounded-full border border-[#c9a96e]/30 animate-ping" />
              <span className="absolute w-20 h-20 rounded-full border border-[#c9a96e]/20" />
              <span className="w-16 h-16 rounded-full bg-[#c9a96e] flex items-center justify-center shadow-[0_0_40px_rgba(201,169,110,0.4)] group-hover:scale-110 group-hover:shadow-[0_0_60px_rgba(201,169,110,0.6)] transition-all duration-300">
                <Play size={26} fill="black" className="text-black translate-x-0.5" />
              </span>
            </span>
            {video.title && (
              <span className="text-white font-semibold text-base md:text-lg drop-shadow-lg tracking-wide text-center px-4 max-w-xs">
                {video.title}
              </span>
            )}
          </button>

          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent opacity-50" />
        </>
      )}
    </div>
  );
}

export default function VideoSection({ apiEndpoint = '/api/video-section' }: { apiEndpoint?: string }) {
  const [config, setConfig] = useState<Config | null>(null);

  useEffect(() => {
    fetch(apiEndpoint)
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setConfig(d.data); })
      .catch(() => {});
  }, [apiEndpoint]);

  if (!config || !config.enabled) return null;

  const activeVideos = config.videos.filter(v => v.active && v.youtubeId);
  if (activeVideos.length === 0) return null;

  const videos = activeVideos.slice(0, 2);

  if (videos.length === 1) {
    return (
      <section className="w-full bg-[#0a0a0a] relative overflow-hidden max-h-[75vh]">
        <SingleVideo video={videos[0]} />
      </section>
    );
  }

  // 2 videos side by side
  return (
    <section className="w-full bg-[#0a0a0a]">
      <div className="grid grid-cols-1 md:grid-cols-2">
        {videos.map((video, i) => (
          <div key={i} className="relative">
            <SingleVideo video={video} />
            {i === 0 && (
              <div className="hidden md:block absolute right-0 top-0 bottom-0 w-px bg-[#c9a96e]/20 z-10" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
