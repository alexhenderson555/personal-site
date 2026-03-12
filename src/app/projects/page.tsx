import Link from "next/link";
import { ExternalLink, Github } from "lucide-react";
import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { PROJECTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Projects | Alex Henderson",
  description: "AI-assisted projects — tools, apps, and experiments.",
};

export default function ProjectsPage() {
  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-glow">
            Projects
          </h1>
          <p className="text-text-secondary mt-3 text-lg">
            Things I build with AI — from quick experiments to full apps.
          </p>
        </div>

        <div className="space-y-4">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group p-6 rounded-xl border border-border bg-surface dot-pattern hover:border-border-hover transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-text-muted">
                      {project.number}
                    </span>
                    <span className="text-xs font-mono text-text-muted">
                      {project.date}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-semibold tracking-tight group-hover:text-accent transition-colors duration-200">
                    <Link href={`/projects/${project.id}`}>
                      {project.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-text-secondary leading-relaxed mt-2">
                    {project.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 mt-1">
                  {project.links.demo && project.links.demo !== "#" && (
                    <a
                      href={project.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-muted hover:text-accent transition-colors duration-200"
                      aria-label={`${project.title} live demo`}
                    >
                      <ExternalLink size={16} />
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
                      <Github size={16} />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
                <div className="ml-auto flex gap-1.5">
                  {project.aiTools.map((tool) => (
                    <Badge key={tool} variant="accent">{tool}</Badge>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
