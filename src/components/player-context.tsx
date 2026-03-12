"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Track } from "@/lib/types";

interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  queue: Track[];
}

interface PlayerContextValue extends PlayerState {
  play: (track: Track, newQueue?: Track[]) => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (pct: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  setQueue: (tracks: Track[]) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be inside PlayerProvider");
  return ctx;
};

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = 0.8;
    }
    const audio = audioRef.current;

    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onEnded = () => handleNext();
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getNextIndex = useCallback(() => {
    if (!currentTrack || queue.length === 0) return -1;
    if (shuffle) {
      const candidates = queue.filter((t) => t.id !== currentTrack.id);
      if (candidates.length === 0) return 0;
      return queue.indexOf(candidates[Math.floor(Math.random() * candidates.length)]);
    }
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    return idx < queue.length - 1 ? idx + 1 : 0;
  }, [currentTrack, queue, shuffle]);

  const getPrevIndex = useCallback(() => {
    if (!currentTrack || queue.length === 0) return -1;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    return idx > 0 ? idx - 1 : queue.length - 1;
  }, [currentTrack, queue]);

  const play = useCallback((track: Track, newQueue?: Track[]) => {
    const audio = audioRef.current;
    if (!audio || !track.src) return;

    if (newQueue) setQueue(newQueue);
    setCurrentTrack(track);
    audio.src = track.src;
    audio.play().catch(() => {});
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    audioRef.current?.play().catch(() => {});
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) pause();
    else resume();
  }, [isPlaying, pause, resume]);

  const handleNext = useCallback(() => {
    const idx = getNextIndex();
    if (idx >= 0 && queue[idx]) {
      play(queue[idx]);
    }
  }, [getNextIndex, queue, play]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const idx = getPrevIndex();
    if (idx >= 0 && queue[idx]) {
      play(queue[idx]);
    }
  }, [getPrevIndex, queue, play]);

  const seek = useCallback((pct: number) => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      audio.currentTime = pct * audio.duration;
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((s) => !s);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        progress,
        duration,
        volume,
        shuffle,
        queue,
        play,
        pause,
        resume,
        togglePlay,
        next: handleNext,
        prev,
        seek,
        setVolume,
        toggleShuffle,
        setQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};
