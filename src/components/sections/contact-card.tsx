import { ArrowUpRight } from "lucide-react";
import { BentoCard } from "@/components/ui/bento-card";
import { SOCIAL_LINKS } from "@/lib/constants";

export const ContactCard = () => {
  return (
    <BentoCard delay={0.4}>
      <h3 className="text-xs font-mono text-text-muted uppercase tracking-widest mb-4">
        Connect
      </h3>
      <div className="space-y-2">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 group"
          >
            <span className="text-sm text-text-secondary group-hover:text-text transition-colors duration-200">
              {link.name}
            </span>
            <ArrowUpRight size={14} className="text-text-muted group-hover:text-accent transition-colors duration-200" aria-hidden="true" />
          </a>
        ))}
      </div>
    </BentoCard>
  );
};
