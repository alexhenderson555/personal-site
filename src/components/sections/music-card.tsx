"use client";

import { Play, Pause } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-card";
import { TRACKS, RECOGNIZED_TRACK_COUNT } from "@/lib/constants";
import { usePlayer } from "@/components/player-context";

export const MusicCard = () => {
  const { play, currentTrack, isPlaying, togglePlay } = usePlayer();

  const handleTrackClick = (index: number) => {
    const track = TRACKS[index];
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      play(track, TRACKS);
    }
  };

  return (
    <BentoCard className="col-span-full lg:col-span-2" delay={0.3}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-glow">
            Music
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            Curated from{" "}
            <span className="font-mono text-accent">{RECOGNIZED_TRACK_COUNT}</span>{" "}
            recognized tracks
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs font-mono text-text-muted">RECOGNIZED</div>
          <div className="font-display text-3xl font-bold tracking-tight">
            {RECOGNIZED_TRACK_COUNT}
          </div>
        </div>
      </div>

      <div className="space-y-0.5 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
        {TRACKS.slice(0, 20).map((track, i) => {
          const isActive = currentTrack?.id === track.id;
          return (
            <button
              key={track.id}
              onClick={() => handleTrackClick(i)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors duration-200 group text-left ${
                isActive
                  ? "bg-accent/10 text-accent"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono text-text-muted w-5 shrink-0 flex items-center justify-center">
                  {isActive && isPlaying ? (
                    <Pause size={12} className="text-accent" />
                  ) : isActive ? (
                    <Play size={12} className="text-accent" />
                  ) : (
                    <span className="group-hover:hidden">{String(i + 1).padStart(2, "0")}</span>
                  )}
                  {!isActive && (
                    <Play size={12} className="text-text-muted hidden group-hover:block" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate transition-colors duration-200 ${
                    isActive ? "text-accent" : "group-hover:text-accent"
                  }`}>
                    {track.title}
                  </p>
                  <p className="text-xs text-text-muted truncate">{track.artist}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-3">
                <span className="text-xs font-mono text-text-muted">
                  {track.duration}
                </span>
                {isActive && isPlaying && (
                  <div className="flex gap-0.5 items-end h-3">
                    <div className="w-0.5 bg-accent animate-pulse" style={{ height: "40%" }} />
                    <div className="w-0.5 bg-accent animate-pulse" style={{ height: "80%", animationDelay: "0.15s" }} />
                    <div className="w-0.5 bg-accent animate-pulse" style={{ height: "60%", animationDelay: "0.3s" }} />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-text-muted text-center mt-4 pt-3 border-t border-border">
        Click a track to play · Full list on the{" "}
        <a href="/music" className="text-accent hover:underline">Music page</a>
      </p>
    </BentoCard>
  );
};
