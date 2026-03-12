"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import {
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Volume2,
  VolumeX,
  ChevronUp,
  ChevronDown,
  X,
  ListMusic,
} from "lucide-react";
import { usePlayer } from "@/components/player-context";
import { TRACKS } from "@/lib/constants";
import type { Track } from "@/lib/types";

function formatTime(s: number) {
  if (!s || !isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export const MusicPlayer = () => {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    shuffle,
    queue,
    play,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleShuffle,
    setQueue,
  } = usePlayer();

  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const bar = progressRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      seek(pct);
    },
    [seek]
  );

  const handleVolumeClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const bar = volumeRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setVolume(pct);
    },
    [setVolume]
  );

  const handleQuickPlay = useCallback(() => {
    if (currentTrack) {
      togglePlay();
    } else {
      setQueue(TRACKS);
      const shuffled = [...TRACKS].sort(() => Math.random() - 0.5);
      play(shuffled[0], TRACKS);
    }
  }, [currentTrack, togglePlay, setQueue, play]);

  if (dismissed) {
    return (
      <button
        onClick={() => setDismissed(false)}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center hover:border-border-hover hover:bg-surface-hover transition-all duration-200 shadow-lg shadow-black/20"
        aria-label="Show music player"
      >
        <Music size={18} className="text-accent" />
      </button>
    );
  }

  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="bg-surface/95 backdrop-blur-md border-t border-border">
        {/* Progress bar (thin, clickable) */}
        <div
          ref={progressRef}
          onClick={handleProgressClick}
          className="h-1 bg-border cursor-pointer group relative"
          role="slider"
          aria-label="Track progress"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-accent transition-[width] duration-100"
            style={{ width: `${pct}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `calc(${pct}% - 6px)` }}
          />
        </div>

        {/* Main controls */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4">
          {/* Track info (left) */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
              <Music size={16} className="text-accent" />
            </div>
            {currentTrack ? (
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{currentTrack.title}</p>
                <p className="text-xs text-text-muted truncate">{currentTrack.artist}</p>
              </div>
            ) : (
              <div className="min-w-0">
                <p className="text-sm text-text-muted">No track playing</p>
                <p className="text-xs text-text-muted">{TRACKS.length} tracks available</p>
              </div>
            )}
          </div>

          {/* Playback controls (center) */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={toggleShuffle}
              className={`p-1.5 sm:p-2 rounded-md transition-colors duration-200 hidden sm:block ${
                shuffle
                  ? "text-accent bg-accent/10"
                  : "text-text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
            >
              <Shuffle size={14} />
            </button>
            <button
              onClick={prev}
              className="p-1.5 sm:p-2 rounded-md text-text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200"
              aria-label="Previous track"
            >
              <SkipBack size={16} />
            </button>
            <button
              onClick={handleQuickPlay}
              className="p-2 sm:p-2.5 rounded-full bg-accent text-white hover:bg-accent/80 transition-colors duration-200"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <button
              onClick={next}
              className="p-1.5 sm:p-2 rounded-md text-text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200"
              aria-label="Next track"
            >
              <SkipForward size={16} />
            </button>
          </div>

          {/* Time + Volume + actions (right) */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
            <span className="text-xs font-mono text-text-muted hidden sm:block whitespace-nowrap">
              {formatTime(progress)} / {formatTime(duration)}
            </span>

            {/* Volume */}
            <div className="items-center gap-1.5 hidden md:flex">
              <button
                onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
                className="p-1 text-text-muted hover:text-text transition-colors"
                aria-label={volume > 0 ? "Mute" : "Unmute"}
              >
                {volume > 0 ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
              <div
                ref={volumeRef}
                onClick={handleVolumeClick}
                className="w-20 h-1 bg-border rounded-full cursor-pointer relative"
              >
                <div
                  className="h-full bg-text-muted rounded-full"
                  style={{ width: `${volume * 100}%` }}
                />
              </div>
            </div>

            {/* Queue toggle */}
            <button
              onClick={() => { setExpanded(!expanded); setShowQueue(!showQueue); }}
              className={`p-1.5 rounded-md transition-colors duration-200 ${
                showQueue && expanded
                  ? "text-accent bg-accent/10"
                  : "text-text-muted hover:text-text hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              aria-label={expanded ? "Hide queue" : "Show queue"}
            >
              <ListMusic size={14} />
            </button>

            <button
              onClick={() => setDismissed(true)}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-text transition-colors duration-200"
              aria-label="Close player"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Expandable queue panel */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            expanded ? "max-h-[360px]" : "max-h-0"
          }`}
        >
          <div className="border-t border-border max-h-[360px] overflow-y-auto scrollbar-thin">
            <div className="max-w-6xl mx-auto px-6 py-2">
              <p className="text-xs font-mono text-text-muted uppercase tracking-widest mb-2">
                Queue · {queue.length} tracks
              </p>
              {queue.map((track, i) => (
                <button
                  key={track.id}
                  onClick={() => play(track)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 text-left ${
                    currentTrack?.id === track.id
                      ? "bg-accent/10 text-accent"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span className="text-xs font-mono text-text-muted w-5 shrink-0 text-right">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{track.title}</p>
                    <p className="text-xs text-text-muted truncate">{track.artist}</p>
                  </div>
                  {currentTrack?.id === track.id && isPlaying && (
                    <div className="flex gap-0.5 items-end h-3">
                      <div className="w-0.5 bg-accent animate-pulse" style={{ height: "40%" }} />
                      <div className="w-0.5 bg-accent animate-pulse" style={{ height: "80%", animationDelay: "0.15s" }} />
                      <div className="w-0.5 bg-accent animate-pulse" style={{ height: "60%", animationDelay: "0.3s" }} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
