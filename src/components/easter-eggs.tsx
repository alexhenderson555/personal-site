"use client";

import { useEffect, useState, useCallback, lazy, Suspense } from "react";

const GridSnake = lazy(() => import("@/components/games/grid-snake").then(m => ({ default: m.GridSnake })));
const TerminalHacker = lazy(() => import("@/components/games/terminal-hacker").then(m => ({ default: m.TerminalHacker })));
const MatrixRain = lazy(() => import("@/components/games/matrix-rain").then(m => ({ default: m.MatrixRain })));
const Breakout = lazy(() => import("@/components/games/breakout").then(m => ({ default: m.Breakout })));
const DotHunter = lazy(() => import("@/components/games/dot-hunter").then(m => ({ default: m.DotHunter })));

type ActiveGame = "snake" | "terminal" | "matrix" | "breakout" | "dots" | null;

const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
const WORDS: Record<string, ActiveGame> = {
  snake: "snake",
  matrix: "matrix",
  breakout: "breakout",
};

export function EasterEggs() {
  const [active, setActive] = useState<ActiveGame>(null);
  const close = useCallback(() => setActive(null), []);

  useEffect(() => {
    let konamiIdx = 0;
    let wordBuffer = "";
    let wordTimer: ReturnType<typeof setTimeout>;

    const onKey = (e: KeyboardEvent) => {
      if (active) return;

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Konami code
      if (e.key === KONAMI[konamiIdx]) {
        konamiIdx++;
        if (konamiIdx === KONAMI.length) {
          setActive("terminal");
          konamiIdx = 0;
          wordBuffer = "";
        }
      } else {
        konamiIdx = 0;
      }

      // Word triggers
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        wordBuffer += e.key.toLowerCase();
        clearTimeout(wordTimer);
        wordTimer = setTimeout(() => { wordBuffer = ""; }, 1500);

        for (const [word, game] of Object.entries(WORDS)) {
          if (wordBuffer.endsWith(word)) {
            setActive(game);
            wordBuffer = "";
            break;
          }
        }
      }
    };

    const onTripleClick = (e: MouseEvent) => {
      if (active) return;
      const target = e.target as HTMLElement;
      if (e.detail === 3 && target.closest("[data-logo]")) {
        setActive("dots");
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onTripleClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onTripleClick);
      clearTimeout(wordTimer);
    };
  }, [active]);

  if (!active) return null;

  return (
    <Suspense fallback={
      <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
        <span className="text-xs font-mono text-white/40 animate-pulse">Loading...</span>
      </div>
    }>
      {active === "snake" && <GridSnake onClose={close} />}
      {active === "terminal" && <TerminalHacker onClose={close} />}
      {active === "matrix" && <MatrixRain onClose={close} />}
      {active === "breakout" && <Breakout onClose={close} />}
      {active === "dots" && <DotHunter onClose={close} />}
    </Suspense>
  );
}
