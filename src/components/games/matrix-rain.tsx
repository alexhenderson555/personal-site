"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const WORDS = [
  "JavaScript", "TypeScript", "React", "Python", "NextJS", "Tailwind",
  "Canvas", "WebGL", "NodeJS", "Linux", "Docker", "Redis",
  "GraphQL", "Prisma", "Groovy", "Kotlin", "Rust", "WASM",
  "Vercel", "GitHub", "Cursor", "AI", "GPT", "Claude",
  "Framer", "Zustand", "Redux", "Vite", "Turbo", "SSH",
];

const MATRIX_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*(){}[]|;:<>?/~";

const FONT_SIZE = 16;
const DROP_SPEED = 0.6;
const TRAIL_LEN = 18;

interface ActiveWord {
  word: string;
  col: number;
  row: number;
  typed: number;
}

function getHighScore(): number {
  try { return Number(localStorage.getItem("matrix_hi") ?? 0); } catch { return 0; }
}
function saveHighScore(s: number) {
  try { localStorage.setItem("matrix_hi", String(s)); } catch { /* noop */ }
}

// Pre-compute trail alpha values
const TRAIL_ALPHAS = Array.from({ length: TRAIL_LEN }, (_, j) =>
  `rgba(0,255,65,${((1 - (j + 1) / TRAIL_LEN) * 0.6).toFixed(3)})`
);

export function MatrixRain({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState(getHighScore);
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [typedCount, setTypedCount] = useState(0);

  const stateRef = useRef({
    cols: 0,
    rows: 0,
    drops: [] as number[],
    chars: [] as string[][],
    activeWords: [] as ActiveWord[],
    score: 0,
    wordTimer: 0,
    currentWord: null as ActiveWord | null,
  });

  const spawnWord = useCallback(() => {
    const s = stateRef.current;
    if (s.activeWords.length >= 3) return;
    const word = WORDS[Math.floor(Math.random() * WORDS.length)].toUpperCase();
    const col = Math.floor(Math.random() * Math.max(1, s.cols - word.length));
    s.activeWords.push({ word, col, row: 0, typed: 0 });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false })!;
    let raf: number;
    let disposed = false;

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      const s = stateRef.current;
      const newCols = Math.floor(canvas.width / FONT_SIZE);
      const newRows = Math.floor(canvas.height / FONT_SIZE);
      if (newCols !== s.cols || newRows !== s.rows) {
        s.cols = newCols;
        s.rows = newRows;
        s.drops = Array.from({ length: s.cols }, () => Math.random() * -s.rows);
        s.chars = Array.from({ length: s.cols }, () =>
          Array.from({ length: s.rows }, () => MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)])
        );
      }
    };
    resize();
    window.addEventListener("resize", resize);

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const render = () => {
      if (disposed) return;
      const s = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Fade trail
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, 0, w, h);

      ctx.font = `${FONT_SIZE}px "JetBrains Mono",monospace`;
      ctx.textBaseline = "top";

      // Rain columns -- batch head chars, then batch trail chars by alpha
      ctx.fillStyle = "#00ff41";
      for (let i = 0; i < s.cols; i++) {
        s.drops[i] += DROP_SPEED;
        if (s.drops[i] > s.rows && Math.random() > 0.98) {
          s.drops[i] = Math.random() * -10;
        }
        const row = Math.floor(s.drops[i]);
        if (row >= 0 && row < s.rows) {
          if (Math.random() < 0.05) {
            s.chars[i][row] = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
          }
          ctx.fillText(s.chars[i][row], i * FONT_SIZE, row * FONT_SIZE);
        }
      }

      // Trails batched by alpha level
      for (let j = 0; j < TRAIL_LEN; j++) {
        ctx.fillStyle = TRAIL_ALPHAS[j];
        for (let i = 0; i < s.cols; i++) {
          const tr = Math.floor(s.drops[i]) - j - 1;
          if (tr >= 0 && tr < s.rows) {
            ctx.fillText(s.chars[i][tr], i * FONT_SIZE, tr * FONT_SIZE);
          }
        }
      }

      // Active words (no shadowBlur -- bold font weight instead)
      for (const aw of s.activeWords) {
        aw.row += 0.02;
        const y = Math.floor(aw.row) * FONT_SIZE;
        for (let c = 0; c < aw.word.length; c++) {
          const x = (aw.col + c) * FONT_SIZE;
          ctx.fillStyle = c < aw.typed ? "#fbbf24" : "#ffffff";
          ctx.fillText(aw.word[c], x, y);
        }
      }

      s.activeWords = s.activeWords.filter(aw => Math.floor(aw.row) < s.rows);
      if (s.currentWord && !s.activeWords.includes(s.currentWord)) {
        s.currentWord = null;
        setCurrentWord(null);
        setTypedCount(0);
      }

      s.wordTimer++;
      if (s.wordTimer > 180) {
        s.wordTimer = 0;
        spawnWord();
      }

      raf = requestAnimationFrame(render);
    };

    spawnWord();
    raf = requestAnimationFrame(render);

    const onKey = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;
      const key = e.key.toUpperCase();
      const s = stateRef.current;

      if (!s.currentWord) {
        const match = s.activeWords.find(aw => aw.typed === 0 && aw.word[0] === key);
        if (match) {
          s.currentWord = match;
          match.typed = 1;
          setCurrentWord(match.word);
          setTypedCount(1);
          if (match.typed === match.word.length) {
            s.score += match.word.length;
            setScore(s.score);
            if (s.score > getHighScore()) { saveHighScore(s.score); setHi(s.score); }
            s.activeWords = s.activeWords.filter(a => a !== match);
            s.currentWord = null;
            setCurrentWord(null);
            setTypedCount(0);
          }
        }
        return;
      }

      if (s.currentWord.word[s.currentWord.typed] === key) {
        s.currentWord.typed++;
        setTypedCount(s.currentWord.typed);
        if (s.currentWord.typed === s.currentWord.word.length) {
          s.score += s.currentWord.word.length;
          setScore(s.score);
          if (s.score > getHighScore()) { saveHighScore(s.score); setHi(s.score); }
          s.activeWords = s.activeWords.filter(a => a !== s.currentWord);
          s.currentWord = null;
          setCurrentWord(null);
          setTypedCount(0);
        }
      } else {
        if (s.currentWord) s.currentWord.typed = 0;
        s.currentWord = null;
        setCurrentWord(null);
        setTypedCount(0);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
    };
  }, [spawnWord]);

  return (
    <GameOverlay title="Matrix Rain" onClose={onClose}>
      <div ref={containerRef} className="w-full h-full relative">
        <canvas ref={canvasRef} className="absolute inset-0" />
        <div className="absolute top-4 left-4 right-4 flex justify-between text-xs font-mono z-10 pointer-events-none">
          <span className="text-green-400/60">
            Score: <span className="text-green-300">{score}</span>
            <span className="ml-4 text-green-500/40">Hi: {hi}</span>
          </span>
          {currentWord && (
            <span className="text-amber-400">
              Typing: {currentWord.slice(0, typedCount)}
              <span className="text-white/60">{currentWord.slice(typedCount)}</span>
            </span>
          )}
        </div>
        <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] font-mono text-green-500/30 pointer-events-none">
          Type the highlighted words as they fall
        </div>
      </div>
    </GameOverlay>
  );
}
