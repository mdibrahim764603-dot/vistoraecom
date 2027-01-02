'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface VideoItem { title: string; youtubeId: string; active: boolean; }
interface Config { enabled: boolean; videos: VideoItem[]; }

function LocalVideoPlayer({ src }: { src: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    const section = sectionRef.current;
    if (!el) return;

    const muteVideo = () => {
      if (!el.muted) {
        el.muted = true;
      }
      setIsMuted(true);
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && section
        ? new IntersectionObserver(
            ([entry]) => {
              if (!entry.isIntersecting) {
                muteVideo();
              }
            },
            { threshold: 0.25 }
          )
        : null;

    if (observer && section) observer.observe(section);

    const handleVisibility = () => {
      if (document.hidden) muteVideo();
    };
    const handleOtherUnmute = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail !== 'showcase') muteVideo();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', muteVideo);
    window.addEventListener('vistora:video-unmuted', handleOtherUnmute);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', muteVideo);
      window.removeEventListener('vistora:video-unmuted', handleOtherUnmute);
      el.muted = true;
      el.pause();
    };
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;

    if (el.paused || el.ended) {
      el.muted = isMuted;
      if (!isMuted) {
        window.dispatchEvent(new CustomEvent('vistora:video-unmuted', { detail: 'showcase' }));
      }
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to muted playback if browser blocks unmuted play
          el.muted = true;
          setIsMuted(true);
          el.play().catch(() => {});
        });
      }
    } else {
      el.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const el = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (el) {
      el.muted = nextMuted;
      if (!nextMuted) {
        window.dispatchEvent(new CustomEvent('vistora:video-unmuted', { detail: 'showcase' }));
      }
    }
  };

  return (
    <section ref={sectionRef} className="w-full bg-[#0a0a0a] relative overflow-hidden">
      <div
        onClick={togglePlay}
        className="relative w-full aspect-video bg-black overflow-hidden group cursor-pointer select-none"
      >
        <video
          ref={videoRef}
          src={`${src}#t=0.1`}
          playsInline
          loop
          preload="metadata"
          muted={isMuted}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          className="w-full h-full object-cover block"
        />

        {/* Subtle overlay when paused */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
            isPlaying
              ? 'opacity-0 group-hover:opacity-100 bg-black/20'
              : 'opacity-100 bg-gradient-to-b from-black/20 via-black/10 to-black/45'
          }`}
        />

        {/* Center Play / Pause button on top of the video */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            togglePlay();
          }}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-300 ${
            isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
          {isPlaying ? (
            <span className="w-16 h-16 rounded-full bg-black/65 backdrop-blur-md border border-[#c9a96e]/60 flex items-center justify-center shadow-[0_0_30px_rgba(0,0,0,0.6)] hover:scale-105 hover:bg-black/80 transition-all duration-200">
              <Pause size={24} className="text-[#c9a96e]" />
            </span>
          ) : (
            <span className="relative flex items-center justify-center">
              <span className="absolute w-24 h-24 rounded-full border border-[#c9a96e]/30 animate-ping" />
              <span className="absolute w-20 h-20 rounded-full border border-[#c9a96e]/25" />
              <span className="w-16 h-16 rounded-full bg-[#c9a96e] flex items-center justify-center shadow-[0_0_40px_rgba(201,169,110,0.45)] group-hover:scale-110 group-hover:shadow-[0_0_60px_rgba(201,169,110,0.65)] transition-all duration-300">
                <Play size={26} fill="black" className="text-black translate-x-0.5" />
              </span>
            </span>
          )}
        </button>

        {/* Bottom-right Music On / Off button */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Turn music on' : 'Turn music off'}
          aria-pressed={!isMuted}
          className="absolute bottom-2 right-2 md:bottom-6 md:right-20 z-20 w-7 h-7 md:w-auto md:h-auto flex items-center justify-center md:gap-2 p-0 md:px-3.5 md:py-2 rounded-full bg-black/35 md:bg-black/75 backdrop-blur-sm md:backdrop-blur-md border border-[#c9a96e]/25 md:border-[#c9a96e]/50 text-[#c9a96e]/75 md:text-[#f5f5f0] text-xs md:text-sm font-medium tracking-wide md:shadow-lg hover:bg-black/90 hover:border-[#c9a96e] transition-all duration-200"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c9a96e]/75 md:text-[#c9a96e]" />
              <span className="hidden md:inline">Music Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#c9a96e]/75 md:text-[#c9a96e]" />
              <span className="hidden md:inline">Music On</span>
            </>
          )}
        </button>

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#c9a96e] to-transparent opacity-50 pointer-events-none" />
      </div>
    </section>
  );
}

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

export default function VideoSection({
  apiEndpoint = '/api/video-section',
  videoSrc,
}: {
  apiEndpoint?: string;
  videoSrc?: string;
}) {
  const [config, setConfig] = useState<Config | null>(null);

  useEffect(() => {
    if (videoSrc) return;
    fetch(apiEndpoint)
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setConfig(d.data); })
      .catch(() => {});
  }, [apiEndpoint, videoSrc]);

  if (videoSrc) {
    return <LocalVideoPlayer src={videoSrc} />;
  }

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