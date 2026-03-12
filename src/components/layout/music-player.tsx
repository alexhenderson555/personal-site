"use client";

import { useState } from "react";
import { Music, ChevronDown, ChevronUp, X } from "lucide-react";
import { SPOTIFY_PLAYLIST_ID } from "@/lib/constants";
import { useTheme } from "@/components/theme-provider";

export const MusicPlayer = () => {
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { theme } = useTheme();
  const spotifyTheme = theme === "dark" ? "0" : "1";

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

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      {/* Collapsed bar */}
      <div className="bg-surface/95 backdrop-blur-md border-t border-border">
        <div className="max-w-6xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Music size={16} className="text-accent" />
            <span className="text-xs font-mono text-text-muted uppercase tracking-widest">
              Now Playing
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-text transition-colors duration-200"
              aria-label={expanded ? "Collapse player" : "Expand player"}
            >
              {expanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 text-text-muted hover:text-text transition-colors duration-200"
              aria-label="Close player"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Spotify embed - always mounted for persistence, toggle visibility */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            expanded ? "max-h-[352px]" : "max-h-[80px]"
          }`}
        >
          <iframe
            src={`https://open.spotify.com/embed/playlist/${SPOTIFY_PLAYLIST_ID}?utm_source=generator&theme=${spotifyTheme}`}
            width="100%"
            height={expanded ? 352 : 80}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="border-0"
            title="Spotify playlist"
          />
        </div>
      </div>
    </div>
  );
};
