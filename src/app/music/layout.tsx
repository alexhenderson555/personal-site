import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Music | Alex Henderson",
  description: "All recognized tracks from my music recognizer – play directly on the site.",
};

export default function MusicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
