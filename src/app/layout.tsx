import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { PlayerProvider } from "@/components/player-context";
import { MusicPlayer } from "@/components/layout/music-player";
import { EasterEggs } from "@/components/easter-eggs";
import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alex Henderson | Developer & Creator",
  description:
    "Personal lab — projects built with AI, music, and experiments.",
  metadataBase: new URL("https://alexhenderson.com"),
  openGraph: {
    title: "Alex Henderson | Developer & Creator",
    description:
      "Personal lab — projects built with AI, music, and experiments.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var t = localStorage.getItem('theme');
                if (!t) t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
                document.documentElement.classList.remove('dark', 'light');
                document.documentElement.classList.add(t);
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen grid-bg">
        <ThemeProvider>
          <PlayerProvider>
            <div className="fixed inset-0 pointer-events-none">
              <div className="absolute inset-y-0 left-[calc(50%-640px)] w-px guide-line hidden xl:block" />
              <div className="absolute inset-y-0 right-[calc(50%-640px)] w-px guide-line hidden xl:block" />
            </div>
            <div className="pb-24">
              {children}
            </div>
            <MusicPlayer />
            <EasterEggs />
          </PlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
