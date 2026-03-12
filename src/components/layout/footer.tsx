import { SOCIAL_LINKS } from "@/lib/constants";
import { Github, Send, Linkedin, Mail } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  github: <Github size={16} />,
  send: <Send size={16} />,
  linkedin: <Linkedin size={16} />,
  mail: <Mail size={16} />,
};

export const Footer = () => {
  return (
    <footer className="border-t border-border mt-20">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-xs text-text-muted font-mono">
          &copy; {new Date().getFullYear()} Alex Henderson
        </span>
        <div className="flex items-center gap-4">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-text transition-colors duration-200"
              aria-label={link.name}
            >
              {iconMap[link.icon]}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};
