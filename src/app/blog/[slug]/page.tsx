import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { BLOG_CONTENT } from "@/lib/blog-content";
import { BLOG_POSTS } from "@/lib/constants";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_CONTENT.find((p) => p.slug === slug);
  if (!post) return { title: "Not Found" };
  return {
    title: `${post.title} | Alex Henderson`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_CONTENT.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text transition-colors duration-200 mb-8"
        >
          <ArrowLeft size={14} />
          Back to blog
        </Link>

        <article>
          <header className="mb-10">
            <div className="flex items-center gap-2 text-xs font-mono text-text-muted mb-4">
              <time dateTime={post.isoDate}>{post.date}</time>
              <span className="w-1 h-1 rounded-full bg-text-muted" />
              <span>{post.readingTime} read</span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-glow leading-tight">
              {post.title}
            </h1>

            <p className="text-lg text-text-secondary mt-4">
              {post.excerpt}
            </p>

            <div className="flex gap-1.5 mt-4">
              {post.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
          </header>

          <div className="border-t border-border pt-10">
            <MarkdownContent content={post.content} />
          </div>
        </article>

        <div className="mt-16 pt-8 border-t border-border">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-accent transition-colors duration-200"
          >
            <ArrowLeft size={14} />
            All posts
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
