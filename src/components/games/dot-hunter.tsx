"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const GAME_DURATION = 30;
const DOT_SIZE = 28;
const INITIAL_DOT_LIFETIME = 1800;
const MIN_DOT_LIFETIME = 600;
const SPAWN_INTERVAL_INITIAL = 1200;
const SPAWN_INTERVAL_MIN = 400;

interface Dot {
  id: number;
  x: number;
  y: number;
  createdAt: number;
  lifetime: number;
}

function getHighScore(): number {
  try { return Number(localStorage.getItem("dots_hi") ?? 0); } catch { return 0; }
}
function setHighScore(s: number) {
  try { localStorage.setItem("dots_hi", String(s)); } catch { /* noop */ }
}

export function DotHunter({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [hi, setHi] = useState(0);
  const [dots, setDots] = useState<Dot[]>([]);
  const [combo, setCombo] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const areaRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);
  const scoreRef = useRef(0);

  useEffect(() => { setHi(getHighScore()); }, []);

  const start = useCallback(() => {
    setPhase("playing");
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setDots([]);
    setCombo(0);
    scoreRef.current = 0;
    nextId.current = 0;
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const iv = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(iv);
          setPhase("over");
          if (scoreRef.current > getHighScore()) {
            setHighScore(scoreRef.current);
            setHi(scoreRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return;

    const elapsed = GAME_DURATION - timeLeft;
    const progress = elapsed / GAME_DURATION;
    const spawnInterval = SPAWN_INTERVAL_INITIAL - (SPAWN_INTERVAL_INITIAL - SPAWN_INTERVAL_MIN) * progress;
    const dotLifetime = INITIAL_DOT_LIFETIME - (INITIAL_DOT_LIFETIME - MIN_DOT_LIFETIME) * progress;

    const spawnDot = () => {
      const area = areaRef.current;
      if (!area) return;
      const w = area.clientWidth - DOT_SIZE * 2;
      const h = area.clientHeight - DOT_SIZE * 2;
      const dot: Dot = {
        id: nextId.current++,
        x: DOT_SIZE + Math.random() * w,
        y: DOT_SIZE + Math.random() * h,
        createdAt: Date.now(),
        lifetime: dotLifetime,
      };
      setDots(prev => [...prev, dot]);
    };

    const iv = setInterval(spawnDot, spawnInterval);
    spawnDot();
    return () => clearInterval(iv);
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase !== "playing") return;
    const iv = setInterval(() => {
      const now = Date.now();
      setDots(prev => {
        const alive = prev.filter(d => now - d.createdAt < d.lifetime);
        if (alive.length < prev.length) setCombo(0);
        return alive;
      });
    }, 50);
    return () => clearInterval(iv);
  }, [phase]);

  const hitDot = (dot: Dot) => {
    setDots(prev => prev.filter(d => d.id !== dot.id));
    const newCombo = combo + 1;
    setCombo(newCombo);
    const points = 1 + Math.floor(newCombo / 3);
    scoreRef.current += points;
    setScore(scoreRef.current);
    setRipples(prev => [...prev, { id: dot.id, x: dot.x, y: dot.y }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== dot.id)), 500);
  };

  return (
    <GameOverlay title="Dot Hunter" onClose={onClose}>
      <div ref={areaRef} className="w-full h-full relative bg-black overflow-hidden select-none">
        {/* Background dots grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* HUD */}
        <div className="absolute top-4 left-4 right-4 flex justify-between text-xs font-mono z-10 pointer-events-none">
          <span className="text-white/50">
            Score: <span className="text-white">{score}</span>
            {combo >= 3 && <span className="text-amber-400 ml-2">x{Math.floor(combo / 3) + 1} combo!</span>}
          </span>
          <span className={`${timeLeft <= 5 ? "text-red-400 animate-pulse" : "text-white/50"}`}>
            {timeLeft}s
          </span>
          <span className="text-white/30">Hi: {hi}</span>
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm font-mono text-white/80 mb-1">Click the glowing dots before they fade</p>
              <p className="text-xs font-mono text-white/40 mb-5">30 seconds – combos give bonus points</p>
              <button
                onClick={start}
                className="px-5 py-2.5 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
              >
                Start Game
              </button>
            </div>
          </div>
        )}

        {phase === "playing" && dots.map((dot) => {
          const age = (Date.now() - dot.createdAt) / dot.lifetime;
          const opacity = age < 0.2 ? age / 0.2 : age > 0.7 ? 1 - (age - 0.7) / 0.3 : 1;
          const scale = age < 0.15 ? 0.5 + (age / 0.15) * 0.5 : 1;
          return (
            <button
              key={dot.id}
              onClick={() => hitDot(dot)}
              className="absolute rounded-full cursor-pointer"
              style={{
                left: dot.x - DOT_SIZE / 2,
                top: dot.y - DOT_SIZE / 2,
                width: DOT_SIZE,
                height: DOT_SIZE,
                background: "var(--color-accent, #6ee7b7)",
                boxShadow: `0 0 20px var(--color-accent, #6ee7b7), 0 0 40px var(--color-accent, #6ee7b7)`,
                opacity: Math.max(0, opacity),
                transform: `scale(${scale})`,
                transition: "transform 0.1s ease-out",
              }}
            />
          );
        })}

        {/* Hit ripples */}
        {ripples.map((r) => (
          <div
            key={r.id}
            className="absolute rounded-full border border-white/30 pointer-events-none animate-ping"
            style={{
              left: r.x - 20,
              top: r.y - 20,
              width: 40,
              height: 40,
            }}
          />
        ))}

        {phase === "over" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="text-center">
              <p className="text-lg font-mono text-white mb-1">Time&apos;s Up!</p>
              <p className="text-2xl font-mono text-white font-bold mb-1">{score}</p>
              <p className="text-xs font-mono text-white/40 mb-5">
                {score > hi ? "New high score!" : `Best: ${hi}`}
              </p>
              <button
                onClick={start}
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
