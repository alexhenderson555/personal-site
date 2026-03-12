"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const PADDLE_W = 100;
const PADDLE_H = 14;
const BALL_R = 7;
const BRICK_ROWS = 5;
const BRICK_COLS = 10;
const BRICK_PAD = 4;

const BRICK_COLORS = [
  "rgba(110, 231, 183, 0.9)",
  "rgba(96, 165, 250, 0.9)",
  "rgba(251, 191, 36, 0.9)",
  "rgba(244, 114, 182, 0.9)",
  "rgba(168, 85, 247, 0.9)",
];

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alive: boolean;
}

function getHighScore(): number {
  try { return Number(localStorage.getItem("breakout_hi") ?? 0); } catch { return 0; }
}
function saveHighScore(s: number) {
  try { localStorage.setItem("breakout_hi", String(s)); } catch { /* noop */ }
}

export function Breakout({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState(getHighScore);
  const [lives, setLives] = useState(3);
  const [phase, setPhase] = useState<"idle" | "playing" | "won" | "lost">("idle");

  const state = useRef({
    paddleX: 0,
    ballX: 0,
    ballY: 0,
    ballDX: 4,
    ballDY: -4,
    bricks: [] as Brick[],
    score: 0,
    lives: 3,
    width: 0,
    height: 0,
    mouseX: 0,
    launched: false,
    phase: "idle" as string,
  });

  const initBricks = useCallback((w: number) => {
    const s = state.current;
    const brickH = 22;
    const topOffset = 60;
    const totalW = w - BRICK_PAD * 2;
    const brickW = (totalW - BRICK_PAD * (BRICK_COLS - 1)) / BRICK_COLS;
    const bricks: Brick[] = [];
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        bricks.push({
          x: BRICK_PAD + c * (brickW + BRICK_PAD),
          y: topOffset + r * (brickH + BRICK_PAD),
          w: brickW,
          h: brickH,
          color: BRICK_COLORS[r % BRICK_COLORS.length],
          alive: true,
        });
      }
    }
    s.bricks = bricks;
  }, []);

  const reset = useCallback(() => {
    const s = state.current;
    s.score = 0;
    s.lives = 3;
    s.launched = false;
    s.phase = "playing";
    s.ballDX = 4 * (Math.random() > 0.5 ? 1 : -1);
    s.ballDY = -4;
    s.paddleX = s.width / 2;
    s.ballX = s.width / 2;
    s.ballY = s.height - 40;
    initBricks(s.width);
    setScore(0);
    setLives(3);
    setPhase("playing");
  }, [initBricks]);

  const resetBall = useCallback(() => {
    const s = state.current;
    s.launched = false;
    s.ballDX = 4 * (Math.random() > 0.5 ? 1 : -1);
    s.ballDY = -4;
    s.ballX = s.paddleX;
    s.ballY = s.height - 40;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false })!;
    let raf: number;
    let disposed = false;
    let gridData: ImageData;

    const buildGrid = (w: number, h: number) => {
      const offscreen = new OffscreenCanvas(w, h);
      const gc = offscreen.getContext("2d")!;
      gc.fillStyle = "#000";
      gc.fillRect(0, 0, w, h);
      gc.strokeStyle = "rgba(255,255,255,0.03)";
      gc.lineWidth = 1;
      gc.beginPath();
      for (let x = 0; x <= w; x += 40) { gc.moveTo(x + 0.5, 0); gc.lineTo(x + 0.5, h); }
      for (let y = 0; y <= h; y += 40) { gc.moveTo(0, y + 0.5); gc.lineTo(w, y + 0.5); }
      gc.stroke();
      return gc.getImageData(0, 0, w, h);
    };

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      state.current.width = canvas.width;
      state.current.height = canvas.height;
      gridData = buildGrid(canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      state.current.mouseX = e.clientX - rect.left;
    };
    const onClick = () => {
      const s = state.current;
      if (s.phase === "playing" && !s.launched) {
        s.launched = true;
      }
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);

    const render = () => {
      if (disposed) return;
      const s = state.current;
      const w = canvas.width;
      const h = canvas.height;

      ctx.putImageData(gridData, 0, 0);

      if (s.phase !== "playing") {
        raf = requestAnimationFrame(render);
        return;
      }

      // Paddle
      s.paddleX = Math.max(PADDLE_W / 2, Math.min(w - PADDLE_W / 2, s.mouseX));
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.roundRect(s.paddleX - PADDLE_W / 2, h - 28, PADDLE_W, PADDLE_H, 4);
      ctx.fill();

      if (!s.launched) {
        s.ballX = s.paddleX;
        s.ballY = h - 40;
      } else {
        s.ballX += s.ballDX;
        s.ballY += s.ballDY;

        if (s.ballX - BALL_R <= 0 || s.ballX + BALL_R >= w) s.ballDX *= -1;
        if (s.ballY - BALL_R <= 0) s.ballDY *= -1;

        if (
          s.ballDY > 0 &&
          s.ballY + BALL_R >= h - 28 &&
          s.ballY + BALL_R <= h - 14 &&
          s.ballX >= s.paddleX - PADDLE_W / 2 - BALL_R &&
          s.ballX <= s.paddleX + PADDLE_W / 2 + BALL_R
        ) {
          s.ballDY *= -1;
          const offset = (s.ballX - s.paddleX) / (PADDLE_W / 2);
          s.ballDX = offset * 5;
          const speed = Math.sqrt(s.ballDX ** 2 + s.ballDY ** 2);
          const targetSpeed = 5 + s.score * 0.05;
          s.ballDX = (s.ballDX / speed) * targetSpeed;
          s.ballDY = (s.ballDY / speed) * targetSpeed;
        }

        if (s.ballY > h + BALL_R) {
          s.lives--;
          setLives(s.lives);
          if (s.lives <= 0) {
            s.phase = "lost";
            setPhase("lost");
            if (s.score > getHighScore()) { saveHighScore(s.score); setHi(s.score); }
          } else {
            resetBall();
          }
        }

        for (const brick of s.bricks) {
          if (!brick.alive) continue;
          if (
            s.ballX + BALL_R > brick.x &&
            s.ballX - BALL_R < brick.x + brick.w &&
            s.ballY + BALL_R > brick.y &&
            s.ballY - BALL_R < brick.y + brick.h
          ) {
            brick.alive = false;
            s.ballDY *= -1;
            s.score++;
            setScore(s.score);
            if (s.score > getHighScore()) { saveHighScore(s.score); setHi(s.score); }
            break;
          }
        }

        if (s.bricks.every(b => !b.alive)) {
          s.phase = "won";
          setPhase("won");
          if (s.score > getHighScore()) { saveHighScore(s.score); setHi(s.score); }
        }
      }

      // Ball (no shadowBlur -- use layered circles)
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, BALL_R + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, BALL_R, 0, Math.PI * 2);
      ctx.fill();

      // Bricks (batch by color, single path per color)
      const colorGroups = new Map<string, Brick[]>();
      for (const brick of s.bricks) {
        if (!brick.alive) continue;
        const group = colorGroups.get(brick.color);
        if (group) group.push(brick);
        else colorGroups.set(brick.color, [brick]);
      }
      for (const [color, bricks] of colorGroups) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (const b of bricks) ctx.roundRect(b.x, b.y, b.w, b.h, 4);
        ctx.fill();
      }
      // Brick borders (single batch)
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const brick of s.bricks) {
        if (!brick.alive) continue;
        ctx.roundRect(brick.x, brick.y, brick.w, brick.h, 4);
      }
      ctx.stroke();

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", resize);
    };
  }, [resetBall]);

  return (
    <GameOverlay title="Breakout" onClose={onClose}>
      <div ref={containerRef} className="w-full h-full relative cursor-none">
        <canvas ref={canvasRef} className="absolute inset-0" />
        <div className="absolute top-4 left-4 right-4 flex justify-between text-xs font-mono z-10 pointer-events-none">
          <span className="text-white/50">
            Score: <span className="text-white">{score}</span>
          </span>
          <span className="text-white/50">
            Lives: <span className="text-white">{"♥".repeat(lives)}</span>
          </span>
          <span className="text-white/30">Hi: {hi}</span>
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center">
              <p className="text-sm font-mono text-white/80 mb-1">Destroy all bricks!</p>
              <p className="text-xs font-mono text-white/40 mb-5">Move mouse to control paddle, click to launch</p>
              <button
                onClick={reset}
                className="px-5 py-2.5 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
              >
                Start Game
              </button>
            </div>
          </div>
        )}

        {phase === "won" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20">
            <div className="text-center">
              <p className="text-lg font-mono text-emerald-300 mb-1">You Win!</p>
              <p className="text-sm font-mono text-white/60 mb-4">Score: {score}</p>
              <button
                onClick={reset}
                className="px-5 py-2.5 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
              >
                Play Again
              </button>
            </div>
          </div>
        )}

        {phase === "lost" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20">
            <div className="text-center">
              <p className="text-lg font-mono text-red-400 mb-1">Game Over</p>
              <p className="text-sm font-mono text-white/60 mb-4">Score: {score}</p>
              <button
                onClick={reset}
                className="px-5 py-2.5 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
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
