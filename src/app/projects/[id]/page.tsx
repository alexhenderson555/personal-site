import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { PROJECTS } from "@/lib/constants";
import { PROJECT_CONTENT } from "@/lib/project-content";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) return { title: "Not Found" };
  return {
    title: `${project.title} | Alex Henderson`,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) notFound();

  const extra = PROJECT_CONTENT[id];
  if (!extra) notFound();

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text transition-colors duration-200 mb-8"
        >
          <ArrowLeft size={14} />
          Back to projects
        </Link>

        <article>
          <header className="mb-10">
            <div className="flex items-center gap-3 text-xs font-mono text-text-muted mb-4">
              <span>{project.number}</span>
              <span className="w-1 h-1 rounded-full bg-text-muted" />
              <span>{project.date}</span>
              <span className="w-1 h-1 rounded-full bg-text-muted" />
              <span>{extra.readingTime} read</span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-glow leading-tight">
              {project.title}
            </h1>

            <p className="text-lg text-text-secondary mt-4">
              {project.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-6">
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
              <div className="flex gap-1.5">
                {project.aiTools.map((tool) => (
                  <Badge key={tool} variant="accent">{tool}</Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 mt-6 pt-6 border-t border-border">
              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors duration-200"
                >
                  <Github size={16} />
                  Source code
                </a>
              )}
              {project.links.demo && project.links.demo !== "#" && (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent transition-colors duration-200"
                >
                  <ExternalLink size={16} />
                  Live demo
                </a>
              )}
            </div>
          </header>

          {project.screenshots && project.screenshots.length > 0 && (
            <div className="grid gap-4 mb-10">
              {project.screenshots.map((src, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border overflow-hidden bg-surface"
                >
                  <Image
                    src={src}
                    alt={`${project.title} screenshot ${i + 1}`}
                    width={800}
                    height={450}
                    className="w-full h-auto"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border pt-10">
            <MarkdownContent content={extra.content} />
          </div>
        </article>

        <div className="mt-16 pt-8 border-t border-border">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-accent transition-colors duration-200"
          >
            <ArrowLeft size={14} />
            All projects
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
