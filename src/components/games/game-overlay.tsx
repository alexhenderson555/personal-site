"use client";

import { useEffect, useCallback } from "react";
import { X } from "lucide-react";

interface GameOverlayProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function GameOverlay({ title, onClose, children }: GameOverlayProps) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [handleKey]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="text-xs font-mono text-white/60 uppercase tracking-widest">
          {title}
        </span>
        <button
          onClick={onClose}
          className="p-1.5 rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close game"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 relative overflow-hidden">{children}</div>
    </div>
  );
}
