'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

export interface VideoChapter {
  id: string;
  title: string;
  timeSeconds: number;
}

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  subtitle?: string;
  chapters?: readonly VideoChapter[];
  onProgress?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  className?: string;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VideoPlayer({
  src,
  poster,
  title,
  subtitle,
  chapters = [],
  onProgress,
  onEnded,
  className,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  };

  const seekTo = (nextTime: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(duration || 0, nextTime));
    video.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !muted;
    setMuted(!muted);
  };

  const handleVolumeChange = (nextVol: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = nextVol;
    video.muted = nextVol === 0;
    setVolume(nextVol);
    setMuted(nextVol === 0);
  };

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate as (typeof SPEED_OPTIONS)[number]);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    if (videoRef.current) videoRef.current.playbackRate = next;
    setPlaybackRate(next);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen();
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        seekTo(currentTime + 10);
      } else if (e.key === 'ArrowLeft') {
        seekTo(currentTime - 10);
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  });

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      aria-label={title ?? 'Lecture video player'}
      className={cn(
        'overflow-hidden ui-raised min-w-0 rounded-2xl focus:outline-none focus:ring-2 focus:ring-ui-ring',
        className,
      )}
    >
      {(title || subtitle) && (
        <div className="border-b border-ui-line px-4 py-2.5">
          {title && <h3 className="text-sm font-semibold text-ui-text">{title}</h3>}
          {subtitle && <p className="text-xs text-ui-muted">{subtitle}</p>}
        </div>
      )}

      <div className="relative bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setCurrentTime(t);
            onProgress?.(t, e.currentTarget.duration);
          }}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
          className="aspect-video w-full cursor-pointer object-contain"
        />

        {/* Custom Themed Control Bar */}
        <div className="bg-ui-primary-gradient/95 flex flex-col gap-2 px-4 py-2.5 text-ui-primary-foreground">
          <div className="relative flex items-center">
            <input
              type="range"
              aria-label="Seek video"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-ui-secondary"
              style={{
                background: `linear-gradient(to right, var(--ui-secondary) ${progressPct}%, rgb(255 255 255 / 0.25) ${progressPct}%)`,
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="rounded-lg bg-ui-secondary px-2.5 py-1 font-semibold text-ui-secondary-foreground hover:bg-ui-secondary-hover cursor-pointer"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => seekTo(currentTime - 10)}
                aria-label="Back 10 seconds"
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
              >
                −10s
              </button>
              <button
                type="button"
                onClick={() => seekTo(currentTime + 10)}
                aria-label="Forward 10 seconds"
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
              >
                +10s
              </button>
              <span className="ml-1 font-mono text-[11px] opacity-90">
                {formatClock(currentTime)} / {formatClock(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleSpeed}
                title="Playback speed"
                className="rounded-md bg-white/10 px-2 py-1 font-mono hover:bg-white/20 cursor-pointer"
              >
                {playbackRate}x
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
              >
                {muted || volume === 0 ? 'Muted' : 'Vol'}
              </button>
              <input
                type="range"
                aria-label="Volume"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-16 cursor-pointer accent-ui-secondary"
              />
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
              >
                Fullscreen
              </button>
            </div>
          </div>
        </div>
      </div>

      {chapters.length > 0 && (
        <div className="border-t border-ui-line bg-ui-surface-subtle/60 px-4 py-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ui-muted">
            Walkthrough Chapters
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => seekTo(ch.timeSeconds)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ui-line bg-ui-card px-2.5 py-1 text-xs text-ui-text transition-colors hover:border-ui-secondary hover:text-ui-primary cursor-pointer"
              >
                <span className="font-mono text-[11px] font-semibold text-ui-secondary">
                  {formatClock(ch.timeSeconds)}
                </span>
                <span>{ch.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
