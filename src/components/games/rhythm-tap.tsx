"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { GameOverlay } from "./game-overlay";

const LANES = 4;
const LANE_KEYS = ["d", "f", "j", "k"];
const LANE_LABELS = ["D", "F", "J", "K"];
const LANE_COLORS = [
  "rgba(110, 231, 183, 0.9)",
  "rgba(96, 165, 250, 0.9)",
  "rgba(251, 191, 36, 0.9)",
  "rgba(244, 114, 182, 0.9)",
];

const NOTE_HEIGHT = 24;
const HIT_ZONE_Y = 0.85;
const HIT_TOLERANCE = 0.06;
const FALL_SPEED_INITIAL = 0.003;
const DEFAULT_BPM = 120;
const NOTE_SPAWN_VARIANCE = 0.4;

interface Note {
  id: number;
  lane: number;
  y: number;
  hit: boolean;
  missed: boolean;
}

type Judgment = "perfect" | "good" | "miss";

interface Flash {
  id: number;
  lane: number;
  judgment: Judgment;
  time: number;
}

function getHighScore(): number {
  try { return Number(localStorage.getItem("rhythm_hi") ?? 0); } catch { return 0; }
}
function setHighScore(s: number) {
  try { localStorage.setItem("rhythm_hi", String(s)); } catch { /* noop */ }
}

export function RhythmTap({ onClose }: { onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [perfect, setPerfect] = useState(0);
  const [good, setGood] = useState(0);
  const [misses, setMisses] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  const [flashes, setFlashes] = useState<Flash[]>([]);
  const [laneFlash, setLaneFlash] = useState<boolean[]>(Array(LANES).fill(false));

  const stateRef = useRef({
    notes: [] as Note[],
    nextId: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfect: 0,
    good: 0,
    misses: 0,
    lastSpawn: 0,
    bpm: DEFAULT_BPM,
    fallSpeed: FALL_SPEED_INITIAL,
    phase: "idle" as string,
    startTime: 0,
    elapsed: 0,
  });

  useEffect(() => { setHi(getHighScore()); }, []);

  const GAME_DURATION = 60;

  const start = useCallback(() => {
    const s = stateRef.current;
    s.notes = [];
    s.nextId = 0;
    s.score = 0;
    s.combo = 0;
    s.maxCombo = 0;
    s.perfect = 0;
    s.good = 0;
    s.misses = 0;
    s.lastSpawn = 0;
    s.fallSpeed = FALL_SPEED_INITIAL;
    s.phase = "playing";
    s.startTime = performance.now();
    s.elapsed = 0;
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setPerfect(0);
    setGood(0);
    setMisses(0);
    setNotes([]);
    setPhase("playing");
  }, []);

  const endGame = useCallback(() => {
    const s = stateRef.current;
    s.phase = "over";
    setPhase("over");
    if (s.score > getHighScore()) {
      setHighScore(s.score);
      setHi(s.score);
    }
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    let raf: number;
    const s = stateRef.current;

    const spawnNote = (now: number) => {
      const beatInterval = 60000 / s.bpm;
      const variance = beatInterval * NOTE_SPAWN_VARIANCE;
      const interval = beatInterval + (Math.random() - 0.5) * variance;

      if (now - s.lastSpawn >= interval) {
        s.lastSpawn = now;
        const lane = Math.floor(Math.random() * LANES);
        s.notes.push({
          id: s.nextId++,
          lane,
          y: -0.05,
          hit: false,
          missed: false,
        });

        // Occasionally double notes
        if (Math.random() < 0.2) {
          let lane2 = lane;
          while (lane2 === lane) lane2 = Math.floor(Math.random() * LANES);
          s.notes.push({
            id: s.nextId++,
            lane: lane2,
            y: -0.05,
            hit: false,
            missed: false,
          });
        }
      }
    };

    const tick = () => {
      if (s.phase !== "playing") return;

      const now = performance.now();
      s.elapsed = (now - s.startTime) / 1000;

      if (s.elapsed >= GAME_DURATION) {
        endGame();
        return;
      }

      // Accelerate over time
      const progress = s.elapsed / GAME_DURATION;
      s.fallSpeed = FALL_SPEED_INITIAL * (1 + progress * 1.5);
      s.bpm = DEFAULT_BPM + progress * 60;

      spawnNote(now);

      // Move notes
      for (const note of s.notes) {
        if (!note.hit && !note.missed) {
          note.y += s.fallSpeed;
          if (note.y > HIT_ZONE_Y + HIT_TOLERANCE * 2) {
            note.missed = true;
            s.combo = 0;
            s.misses++;
            setCombo(0);
            setMisses(s.misses);
          }
        }
      }

      // Remove old notes
      s.notes = s.notes.filter(n => n.y < 1.2 || n.hit);

      setNotes([...s.notes]);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, endGame]);

  const hitLane = useCallback((lane: number) => {
    const s = stateRef.current;
    if (s.phase !== "playing") return;

    setLaneFlash(prev => {
      const next = [...prev];
      next[lane] = true;
      return next;
    });
    setTimeout(() => {
      setLaneFlash(prev => {
        const next = [...prev];
        next[lane] = false;
        return next;
      });
    }, 100);

    const candidates = s.notes
      .filter(n => n.lane === lane && !n.hit && !n.missed)
      .sort((a, b) => Math.abs(a.y - HIT_ZONE_Y) - Math.abs(b.y - HIT_ZONE_Y));

    if (candidates.length === 0) return;

    const note = candidates[0];
    const dist = Math.abs(note.y - HIT_ZONE_Y);

    let judgment: Judgment;
    let points: number;

    if (dist < HIT_TOLERANCE * 0.4) {
      judgment = "perfect";
      points = 100;
      s.perfect++;
      setPerfect(s.perfect);
    } else if (dist < HIT_TOLERANCE) {
      judgment = "good";
      points = 50;
      s.good++;
      setGood(s.good);
    } else if (dist < HIT_TOLERANCE * 2) {
      judgment = "good";
      points = 25;
      s.good++;
      setGood(s.good);
    } else {
      return;
    }

    note.hit = true;
    s.combo++;
    if (s.combo > s.maxCombo) {
      s.maxCombo = s.combo;
      setMaxCombo(s.maxCombo);
    }
    const comboMultiplier = 1 + Math.floor(s.combo / 10) * 0.5;
    s.score += Math.round(points * comboMultiplier);
    setScore(s.score);
    setCombo(s.combo);

    setFlashes(prev => [...prev, { id: note.id, lane, judgment, time: Date.now() }]);
    setTimeout(() => {
      setFlashes(prev => prev.filter(f => f.id !== note.id));
    }, 600);
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    const onKey = (e: KeyboardEvent) => {
      const idx = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (idx >= 0) {
        e.preventDefault();
        hitLane(idx);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, hitLane]);

  const timeLeft = Math.max(0, GAME_DURATION - stateRef.current.elapsed);

  return (
    <GameOverlay title="Rhythm Tap" onClose={onClose}>
      <div ref={containerRef} className="w-full h-full relative bg-black overflow-hidden select-none">
        {/* HUD */}
        <div className="absolute top-3 left-4 right-4 flex justify-between text-xs font-mono z-10 pointer-events-none">
          <span className="text-white/50">
            Score: <span className="text-white">{score}</span>
            {combo >= 5 && <span className="text-amber-400 ml-2">x{combo}</span>}
          </span>
          <span className={`${timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-white/50"}`}>
            {Math.ceil(timeLeft)}s
          </span>
          <span className="text-white/30">Hi: {hi}</span>
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="text-center max-w-sm px-4">
              <p className="text-sm font-mono text-white/80 mb-1">Hit the notes as they reach the line</p>
              <div className="flex justify-center gap-3 my-4">
                {LANE_LABELS.map((k, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-lg border border-white/20 flex items-center justify-center font-mono text-sm"
                    style={{ color: LANE_COLORS[i] }}
                  >
                    {k}
                  </div>
                ))}
              </div>
              <p className="text-xs font-mono text-white/40 mb-5">60 seconds – speed increases over time</p>
              <button
                onClick={start}
                className="px-5 py-2.5 text-xs font-mono border border-white/20 text-white/80 rounded hover:bg-white/10 transition-colors"
              >
                Start Game
              </button>
            </div>
          </div>
        )}

        {phase === "playing" && (
          <div className="absolute inset-0 flex">
            {Array.from({ length: LANES }).map((_, lane) => {
              const laneWidth = 100 / LANES;
              return (
                <div
                  key={lane}
                  className="relative h-full"
                  style={{ width: `${laneWidth}%` }}
                  onClick={() => hitLane(lane)}
                >
                  {/* Lane divider */}
                  <div className="absolute inset-y-0 right-0 w-px bg-white/5" />

                  {/* Lane flash */}
                  {laneFlash[lane] && (
                    <div
                      className="absolute inset-0 opacity-20 transition-opacity"
                      style={{ background: LANE_COLORS[lane] }}
                    />
                  )}

                  {/* Hit zone line */}
                  <div
                    className="absolute left-0 right-0 h-px"
                    style={{
                      top: `${HIT_ZONE_Y * 100}%`,
                      background: LANE_COLORS[lane],
                      opacity: 0.5,
                      boxShadow: `0 0 8px ${LANE_COLORS[lane]}`,
                    }}
                  />

                  {/* Key label */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 font-mono text-xs opacity-30"
                    style={{
                      top: `${HIT_ZONE_Y * 100 + 3}%`,
                      color: LANE_COLORS[lane],
                    }}
                  >
                    {LANE_LABELS[lane]}
                  </div>

                  {/* Notes */}
                  {notes
                    .filter(n => n.lane === lane && !n.hit)
                    .map(note => (
                      <div
                        key={note.id}
                        className="absolute left-1/2 -translate-x-1/2 rounded-md"
                        style={{
                          width: "60%",
                          height: NOTE_HEIGHT,
                          top: `${note.y * 100}%`,
                          background: note.missed ? "rgba(255,60,60,0.4)" : LANE_COLORS[lane],
                          boxShadow: note.missed ? undefined : `0 0 12px ${LANE_COLORS[lane]}`,
                          opacity: note.missed ? 0.3 : 1,
                        }}
                      />
                    ))}

                  {/* Judgment flashes */}
                  {flashes
                    .filter(f => f.lane === lane)
                    .map(f => (
                      <div
                        key={f.id}
                        className="absolute left-1/2 -translate-x-1/2 text-xs font-mono font-bold animate-bounce pointer-events-none"
                        style={{
                          top: `${(HIT_ZONE_Y - 0.06) * 100}%`,
                          color: f.judgment === "perfect" ? "#fbbf24" : "#6ee7b7",
                        }}
                      >
                        {f.judgment === "perfect" ? "PERFECT" : "GOOD"}
                      </div>
                    ))}
                </div>
              );
            })}
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-20">
            <div className="text-center">
              <p className="text-lg font-mono text-white mb-2">Results</p>
              <p className="text-3xl font-mono text-white font-bold mb-4">{score}</p>
              <div className="grid grid-cols-3 gap-4 text-xs font-mono mb-6">
                <div>
                  <p className="text-amber-400">{perfect}</p>
                  <p className="text-white/30">Perfect</p>
                </div>
                <div>
                  <p className="text-emerald-400">{good}</p>
                  <p className="text-white/30">Good</p>
                </div>
                <div>
                  <p className="text-red-400">{misses}</p>
                  <p className="text-white/30">Miss</p>
                </div>
              </div>
              <p className="text-xs font-mono text-white/40 mb-5">Max Combo: {maxCombo}</p>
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
