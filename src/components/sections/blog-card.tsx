import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BentoCard } from "@/components/ui/bento-card";
import type { BlogPost } from "@/lib/types";

interface BlogCardProps {
  post: BlogPost;
  delay?: number;
}

export const BlogCard = ({ post, delay = 0 }: BlogCardProps) => {
  return (
    <BentoCard className="group" delay={delay}>
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <span>{post.date}</span>
          <span className="w-1 h-1 rounded-full bg-text-muted" />
          <span>{post.readingTime}</span>
        </div>
        <h3 className="font-display text-lg font-semibold tracking-tight group-hover:text-accent transition-colors duration-200">
          <Link href={`/blog/${post.slug}`}>
            {post.title}
          </Link>
        </h3>
        <p className="text-sm text-text-secondary leading-relaxed">
          {post.excerpt}
        </p>
      </div>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
        <div className="flex gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
        <ArrowRight size={14} className="text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all duration-200" />
      </div>
    </BentoCard>
  );
};
