"use client";

import { useState, lazy, Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Terminal, Target, Music, Binary, Gamepad2, Blocks } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

const GridSnake = lazy(() => import("@/components/games/grid-snake").then(m => ({ default: m.GridSnake })));
const TerminalHacker = lazy(() => import("@/components/games/terminal-hacker").then(m => ({ default: m.TerminalHacker })));
const DotHunter = lazy(() => import("@/components/games/dot-hunter").then(m => ({ default: m.DotHunter })));
const MatrixRain = lazy(() => import("@/components/games/matrix-rain").then(m => ({ default: m.MatrixRain })));
const Breakout = lazy(() => import("@/components/games/breakout").then(m => ({ default: m.Breakout })));
const RhythmTap = lazy(() => import("@/components/games/rhythm-tap").then(m => ({ default: m.RhythmTap })));

type GameId = "snake" | "terminal" | "dots" | "matrix" | "breakout" | "rhythm" | null;

const GAME_LIST = [
  { id: "terminal" as const, title: "Terminal Hacker", desc: "Fake terminal with hidden commands and secrets", icon: Terminal, hint: "Easter egg: Konami code" },
  { id: "dots" as const, title: "Dot Hunter", desc: "Click the glowing dots before they fade away", icon: Target, hint: "Easter egg: triple-click logo" },
  { id: "rhythm" as const, title: "Rhythm Tap", desc: "Hit falling notes to the beat – syncs with the music player", icon: Music, hint: "Page exclusive" },
  { id: "matrix" as const, title: "Matrix Rain", desc: "Type falling words as symbols rain down the screen", icon: Binary, hint: "Easter egg: type \"matrix\"" },
  { id: "snake" as const, title: "Grid Snake", desc: "Classic snake crawling across the site grid", icon: Gamepad2, hint: "Easter egg: type \"snake\"" },
  { id: "breakout" as const, title: "Breakout", desc: "Destroy bento-styled bricks with a bouncing ball", icon: Blocks, hint: "Easter egg: type \"breakout\"" },
];

export default function GamesPage() {
  const [active, setActive] = useState<GameId>(null);

  if (active) {
    return (
      <Suspense fallback={
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <span className="text-xs font-mono text-white/40 animate-pulse">Loading...</span>
        </div>
      }>
        {active === "snake" && <GridSnake onClose={() => setActive(null)} />}
        {active === "terminal" && <TerminalHacker onClose={() => setActive(null)} />}
        {active === "dots" && <DotHunter onClose={() => setActive(null)} />}
        {active === "matrix" && <MatrixRain onClose={() => setActive(null)} />}
        {active === "breakout" && <Breakout onClose={() => setActive(null)} />}
        {active === "rhythm" && <RhythmTap onClose={() => setActive(null)} />}
      </Suspense>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft size={14} /> Back
        </Link>

        <div className="mb-12">
          <p className="text-xs font-mono text-accent tracking-widest uppercase mb-2">
            /games
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-medium tracking-tight mb-3">
            Mini-Games
          </h1>
          <p className="text-text-muted max-w-lg">
            Six browser games hidden throughout the site. Play them here or find their secret triggers.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAME_LIST.map((game) => (
            <button
              key={game.id}
              onClick={() => setActive(game.id)}
              className="group text-left p-5 rounded-xl border border-border bg-surface hover:border-accent/40 transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent/20 transition-colors">
                  <game.icon size={18} />
                </div>
                <h2 className="font-display font-medium text-sm">{game.title}</h2>
              </div>
              <p className="text-xs text-text-muted leading-relaxed mb-3">
                {game.desc}
              </p>
              <span className="text-[10px] font-mono text-text-muted/60 uppercase tracking-widest">
                {game.hint}
              </span>
            </button>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
