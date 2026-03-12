import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { TRACKS, RECOGNIZED_TRACK_COUNT } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Music | Alex Henderson",
  description: "Curated tracks from hundreds of recognized songs.",
};

const ytMusicSearch = (artist: string, title: string) =>
  `https://music.youtube.com/search?q=${encodeURIComponent(`${artist} ${title}`)}`;

export default function MusicPage() {
  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-glow">
            Music
          </h1>
          <p className="text-text-secondary mt-3 text-lg">
            A selection from{" "}
            <span className="font-mono text-accent">{RECOGNIZED_TRACK_COUNT}</span>{" "}
            tracks picked up by my music recognizer.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface dot-pattern overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto] gap-x-4 px-5 py-3 border-b border-border text-xs font-mono text-text-muted uppercase tracking-widest">
            <span>#</span>
            <span>Title</span>
            <span className="hidden sm:block">Duration</span>
            <span className="w-4" />
          </div>

          <div className="divide-y divide-border">
            {TRACKS.map((track, i) => (
              <a
                key={track.id}
                href={ytMusicSearch(track.artist, track.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="grid grid-cols-[auto_1fr_auto_auto] gap-x-4 items-center px-5 py-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 group"
              >
                <span className="text-xs font-mono text-text-muted w-6 text-right">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate group-hover:text-accent transition-colors duration-200">
                    {track.title}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {track.artist}
                  </p>
                </div>
                <span className="text-xs font-mono text-text-muted hidden sm:block">
                  {track.duration}
                </span>
                <ExternalLink
                  size={12}
                  className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>

        <p className="text-sm text-text-muted text-center mt-6">
          Use the player at the bottom to listen while you browse.
        </p>
      </main>
      <Footer />
    </>
  );
}
