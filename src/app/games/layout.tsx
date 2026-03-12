import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Games | Alex Henderson",
  description: "Hidden mini-games – play directly in the browser.",
};

export default function GamesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
