"use client";

import { Play, Pause, Shuffle } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TRACKS, RECOGNIZED_TRACK_COUNT } from "@/lib/constants";
import { usePlayer } from "@/components/player-context";

export default function MusicPage() {
  const { play, currentTrack, isPlaying, togglePlay, toggleShuffle, shuffle, setQueue } = usePlayer();

  const handleTrackClick = (index: number) => {
    const track = TRACKS[index];
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      play(track, TRACKS);
    }
  };

  const handleShuffleAll = () => {
    const shuffled = [...TRACKS].sort(() => Math.random() - 0.5);
    play(shuffled[0], shuffled);
  };

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-glow">
              Music
            </h1>
            <p className="text-text-secondary mt-3 text-lg">
              All{" "}
              <span className="font-mono text-accent">{RECOGNIZED_TRACK_COUNT}</span>{" "}
              tracks picked up by my music recognizer.
            </p>
          </div>
          <button
            onClick={handleShuffleAll}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/80 transition-colors duration-200 shrink-0"
          >
            <Shuffle size={14} />
            <span className="text-sm font-medium">Shuffle All</span>
          </button>
        </div>

        <div className="rounded-xl border border-border bg-surface dot-pattern overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto] gap-x-4 px-5 py-3 border-b border-border text-xs font-mono text-text-muted uppercase tracking-widest">
            <span className="w-6">#</span>
            <span>Title</span>
            <span className="hidden sm:block">Duration</span>
          </div>

          <div className="divide-y divide-border">
            {TRACKS.map((track, i) => {
              const isActive = currentTrack?.id === track.id;
              return (
                <button
                  key={track.id}
                  onClick={() => handleTrackClick(i)}
                  className={`w-full grid grid-cols-[auto_1fr_auto] gap-x-4 items-center px-5 py-3 transition-colors duration-200 group text-left ${
                    isActive
                      ? "bg-accent/10"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span className="text-xs font-mono w-6 text-right flex items-center justify-end">
                    {isActive && isPlaying ? (
                      <Pause size={12} className="text-accent" />
                    ) : isActive ? (
                      <Play size={12} className="text-accent" />
                    ) : (
                      <>
                        <span className="group-hover:hidden text-text-muted">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <Play size={12} className="text-text-muted hidden group-hover:block" />
                      </>
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate transition-colors duration-200 ${
                      isActive ? "text-accent" : "group-hover:text-accent"
                    }`}>
                      {track.title}
                    </p>
                    <p className="text-xs text-text-muted truncate">
                      {track.artist}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-text-muted hidden sm:block">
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
        </div>

        <p className="text-sm text-text-muted text-center mt-6">
          Click any track to play. The player stays active as you browse the site.
        </p>
      </main>
      <Footer />
    </>
  );
}
