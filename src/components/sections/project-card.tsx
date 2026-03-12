import { ExternalLink, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BentoCard } from "@/components/ui/bento-card";
import type { Project } from "@/lib/types";

interface ProjectCardProps {
  project: Project;
  delay?: number;
}

export const ProjectCard = ({ project, delay = 0 }: ProjectCardProps) => {
  const primaryLink = project.links.github || (project.links.demo !== "#" ? project.links.demo : undefined);

  return (
    <BentoCard className="group relative" delay={delay}>
      <div className="absolute top-4 right-4">
        <span className="text-xs font-mono text-text-muted border border-border rounded px-1.5 py-0.5">
          {project.number}
        </span>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-xl font-semibold tracking-tight group-hover:text-accent transition-colors duration-200">
          {primaryLink ? (
            <a href={primaryLink} target="_blank" rel="noopener noreferrer">
              {project.title}
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p className="text-xs font-mono text-text-muted uppercase tracking-widest">
          {project.date}
        </p>
        <p className="text-sm text-text-secondary leading-relaxed">
          {project.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-4">
        {project.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
        {project.links.demo && project.links.demo !== "#" && (
          <a
            href={project.links.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-accent transition-colors duration-200"
            aria-label={`${project.title} live demo`}
          >
            <ExternalLink size={14} />
          </a>
        )}
        {project.links.github && (
          <a
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-accent transition-colors duration-200"
            aria-label={`${project.title} source code`}
          >
            <Github size={14} />
          </a>
        )}
        <div className="ml-auto flex gap-1">
          {project.aiTools.map((tool) => (
            <Badge key={tool} variant="accent">{tool}</Badge>
          ))}
        </div>
      </div>
    </BentoCard>
  );
};
