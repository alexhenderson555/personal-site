import { BentoCard } from "@/components/ui/bento-card";
import { PROJECTS } from "@/lib/constants";

export const StatusCard = () => {
  return (
    <BentoCard delay={0.1}>
      <h3 className="text-xs font-mono text-text-muted uppercase tracking-widest mb-3">
        Status
      </h3>
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
        </span>
        <span className="text-sm text-text-secondary">
          Building with AI
        </span>
      </div>
      <div className="mt-4 pt-3 border-t border-border">
        <div className="text-xs text-text-muted font-mono">PROJECTS</div>
        <div className="font-display text-4xl font-bold tracking-tight mt-1">
          {String(PROJECTS.length).padStart(2, "0")}
        </div>
      </div>
    </BentoCard>
  );
};
