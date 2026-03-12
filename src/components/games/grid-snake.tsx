"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const CELL = 20;
const SPEED_INITIAL = 120;
const SPEED_MIN = 60;

type Dir = [number, number];
type Pos = [number, number];

function getHighScore(): number {
  try { return Number(localStorage.getItem("snake_hi") ?? 0); } catch { return 0; }
}
function saveHighScore(s: number) {
  try { localStorage.setItem("snake_hi", String(s)); } catch { /* noop */ }
}

export function GridSnake({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState(getHighScore);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  const state = useRef({
    snake: [[5, 5]] as Pos[],
    dir: [1, 0] as Dir,
    nextDir: [1, 0] as Dir,
    food: [10, 10] as Pos,
    score: 0,
    gameOver: false,
    started: false,
    cols: 30,
    rows: 20,
    speed: SPEED_INITIAL,
    lastTick: 0,
    gridImage: null as ImageBitmap | null,
  });

  const placeFood = useCallback(() => {
    const s = state.current;
    let pos: Pos;
    do {
      pos = [
        Math.floor(Math.random() * s.cols),
        Math.floor(Math.random() * s.rows),
      ];
    } while (s.snake.some(([x, y]) => x === pos[0] && y === pos[1]));
    s.food = pos;
  }, []);

  const reset = useCallback(() => {
    const s = state.current;
    s.snake = [[5, 5]];
    s.dir = [1, 0];
    s.nextDir = [1, 0];
    s.score = 0;
    s.gameOver = false;
    s.started = true;
    s.speed = SPEED_INITIAL;
    s.lastTick = 0;
    placeFood();
    setScore(0);
    setGameOver(false);
    setStarted(true);
  }, [placeFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false })!;
    let raf: number;
    let disposed = false;

    const buildGrid = (w: number, h: number) => {
      const offscreen = new OffscreenCanvas(w, h);
      const gc = offscreen.getContext("2d")!;
      gc.fillStyle = "rgba(0,0,0,1)";
      gc.fillRect(0, 0, w, h);
      gc.strokeStyle = "rgba(255,255,255,0.04)";
      gc.lineWidth = 1;
      gc.beginPath();
      for (let x = 0; x <= w; x += CELL) { gc.moveTo(x + 0.5, 0); gc.lineTo(x + 0.5, h); }
      for (let y = 0; y <= h; y += CELL) { gc.moveTo(0, y + 0.5); gc.lineTo(w, y + 0.5); }
      gc.stroke();
      return gc.getImageData(0, 0, w, h);
    };

    let gridData: ImageData;

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width = w;
      canvas.height = h;
      state.current.cols = Math.floor(w / CELL);
      state.current.rows = Math.floor(h / CELL);
      gridData = buildGrid(w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-accent").trim() || "#6ee7b7";

    const tick = (time: number) => {
      if (disposed) return;
      const s = state.current;
      const w = canvas.width;
      const h = canvas.height;

      if (s.started && !s.gameOver) {
        if (time - s.lastTick >= s.speed) {
          s.lastTick = time;
          s.dir = s.nextDir;
          const head: Pos = [
            s.snake[0][0] + s.dir[0],
            s.snake[0][1] + s.dir[1],
          ];

          if (
            head[0] < 0 || head[0] >= s.cols ||
            head[1] < 0 || head[1] >= s.rows ||
            s.snake.some(([x, y]) => x === head[0] && y === head[1])
          ) {
            s.gameOver = true;
            setGameOver(true);
            if (s.score > getHighScore()) {
              saveHighScore(s.score);
              setHi(s.score);
            }
          } else {
            s.snake.unshift(head);
            if (head[0] === s.food[0] && head[1] === s.food[1]) {
              s.score++;
              setScore(s.score);
              s.speed = Math.max(SPEED_MIN, SPEED_INITIAL - s.score * 3);
              placeFood();
            } else {
              s.snake.pop();
            }
          }
        }
      }

      // Draw: blit pre-rendered grid
      ctx.putImageData(gridData, 0, 0);

      // Food (simple glow via two rects instead of shadowBlur)
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = accentColor;
      ctx.fillRect(s.food[0] * CELL - 2, s.food[1] * CELL - 2, CELL + 4, CELL + 4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = accentColor;
      ctx.fillRect(s.food[0] * CELL + 3, s.food[1] * CELL + 3, CELL - 6, CELL - 6);

      // Snake body (batch by similar alpha)
      const len = s.snake.length;
      for (let i = len - 1; i >= 0; i--) {
        const alpha = 1 - (i / len) * 0.6;
        ctx.fillStyle = i === 0
          ? `rgba(255,255,255,${alpha})`
          : `rgba(255,255,255,${alpha * 0.7})`;
        ctx.fillRect(s.snake[i][0] * CELL + 1, s.snake[i][1] * CELL + 1, CELL - 2, CELL - 2);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      const s = state.current;
      if (s.gameOver) return;
      const map: Record<string, Dir> = {
        ArrowUp: [0, -1], ArrowDown: [0, 1],
        ArrowLeft: [-1, 0], ArrowRight: [1, 0],
        w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
      };
      const nd = map[e.key];
      if (nd && (nd[0] + s.dir[0] !== 0 || nd[1] + s.dir[1] !== 0)) {
        e.preventDefault();
        s.nextDir = nd;
        if (!s.started) {
          s.started = true;
          setStarted(true);
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
    };
  }, [placeFood]);

  return (
    <GameOverlay title="Grid Snake" onClose={onClose}>
      <div ref={containerRef} className="w-full h-full relative">
        <canvas ref={canvasRef} className="absolute inset-0" />
        <div className="absolute top-4 left-4 text-xs font-mono text-white/50">
          Score: <span className="text-white">{score}</span>
          <span className="ml-4">Hi: {hi}</span>
        </div>
        {!started && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm font-mono text-white/80 mb-2">Press arrow keys or WASD to start</p>
              <p className="text-xs font-mono text-white/30">ESC to close</p>
            </div>
          </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="text-center">
              <p className="text-lg font-mono text-white mb-1">Game Over</p>
              <p className="text-sm font-mono text-white/60 mb-4">Score: {score}</p>
              <button
                onClick={reset}
                className="px-4 py-2 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </GameOverlay>
  );
}
