"use client";

import { ExternalLink } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-card";
import { TRACKS, RECOGNIZED_TRACK_COUNT } from "@/lib/constants";

const ytMusicSearch = (artist: string, title: string) =>
  `https://music.youtube.com/search?q=${encodeURIComponent(`${artist} ${title}`)}`;

export const MusicCard = () => {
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
        {TRACKS.map((track, i) => (
          <a
            key={track.id}
            href={ytMusicSearch(track.artist, track.title)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs font-mono text-text-muted w-5 shrink-0">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate group-hover:text-accent transition-colors duration-200">
                  {track.title}
                </p>
                <p className="text-xs text-text-muted truncate">{track.artist}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-3">
              <span className="text-xs font-mono text-text-muted">
                {track.duration}
              </span>
              <ExternalLink
                size={12}
                className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                aria-hidden="true"
              />
            </div>
          </a>
        ))}
      </div>

      <p className="text-xs text-text-muted text-center mt-4 pt-3 border-t border-border">
        Use the player at the bottom to listen while you browse
      </p>
    </BentoCard>
  );
};
