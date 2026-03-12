import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SOCIAL_LINKS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact | Alex Henderson",
  description: "Get in touch — links and ways to reach me.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <main className="max-w-xl mx-auto px-6 py-16">
        <div className="mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-glow">
            Contact
          </h1>
          <p className="text-text-secondary mt-3 text-lg">
            Have a question or want to collaborate? Reach out.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface dot-pattern overflow-hidden divide-y divide-border">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-6 py-5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 group"
            >
              <div>
                <p className="font-medium group-hover:text-accent transition-colors duration-200">
                  {link.name}
                </p>
                <p className="text-sm text-text-muted mt-0.5">
                  {link.url.replace(/^(https?:\/\/|mailto:)/, "")}
                </p>
              </div>
              <ArrowUpRight
                size={18}
                className="text-text-muted group-hover:text-accent transition-colors duration-200 shrink-0"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
