import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HeroCard } from "@/components/sections/hero-card";
import { ProjectCard } from "@/components/sections/project-card";
import { MusicCard } from "@/components/sections/music-card";
import { BlogCard } from "@/components/sections/blog-card";
import { SkillsCard } from "@/components/sections/skills-card";
import { StatusCard } from "@/components/sections/status-card";
import { ContactCard } from "@/components/sections/contact-card";
import { PROJECTS, BLOG_POSTS } from "@/lib/constants";

export default function Home() {
  return (
    <>
      <Header />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Row 1: Hero (2 cols) + Status */}
          <HeroCard />
          <StatusCard />

          {/* Row 2: Projects */}
          {PROJECTS.slice(0, 3).map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              delay={0.1 + i * 0.05}
            />
          ))}

          {/* Row 3: Music (2 cols) + Skills */}
          <MusicCard />
          <SkillsCard />

          {/* Row 4: Blog posts + Contact */}
          {BLOG_POSTS.slice(0, 2).map((post, i) => (
            <BlogCard
              key={post.slug}
              post={post}
              delay={0.35 + i * 0.05}
            />
          ))}
          <ContactCard />
        </div>
      </main>
      <Footer />
    </>
  );
}
