import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { BLOG_POSTS } from "@/lib/constants";

export const metadata = {
  title: "Blog | Alex Henderson",
  description: "Thoughts on AI-assisted development, music, and building things.",
};

export default function BlogPage() {
  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-glow">
            Blog
          </h1>
          <p className="text-text-secondary mt-3 text-lg">
            Thoughts on AI-assisted development, music, and building things.
          </p>
        </div>

        <div className="space-y-2">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block group"
            >
              <article className="p-6 rounded-xl border border-border bg-surface dot-pattern hover:border-border-hover transition-all duration-200">
                <div className="flex items-center gap-2 text-xs font-mono text-text-muted mb-3">
                  <time dateTime={post.isoDate}>{post.date}</time>
                  <span className="w-1 h-1 rounded-full bg-text-muted" />
                  <span>{post.readingTime} read</span>
                </div>

                <h2 className="font-display text-xl font-semibold tracking-tight group-hover:text-accent transition-colors duration-200">
                  {post.title}
                </h2>

                <p className="text-sm text-text-secondary mt-2 leading-relaxed">
                  {post.excerpt}
                </p>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <div className="flex gap-1.5">
                    {post.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                  <span className="flex items-center gap-1 text-xs text-text-muted group-hover:text-accent transition-colors duration-200">
                    Read
                    <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform duration-200" />
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
