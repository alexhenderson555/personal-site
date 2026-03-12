import { Project, BlogPost, Track } from "./types";

export const SITE = {
  name: "Alex Henderson",
  shortName: "AH",
  title: "Developer & Creator",
  tagline: "Building things with AI",
  description: "Personal lab — projects, music, and experiments.",
  url: "https://alexhenderson.com",
};

export const NAV_LINKS = [
  { label: "Projects", href: "/projects" },
  { label: "Music", href: "/music" },
  { label: "Games", href: "/games" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const SOCIAL_LINKS = [
  { name: "GitHub", url: "https://github.com/alexhenderson555", icon: "github" },
  { name: "Telegram", url: "https://t.me/alexhenderson", icon: "send" },
  { name: "LinkedIn", url: "https://linkedin.com/in/alexhenderson", icon: "linkedin" },
  { name: "Email", url: "mailto:hello@alexhenderson.com", icon: "mail" },
] as const;

export const PROJECTS: Project[] = [
  {
    id: "music-recognizer",
    number: "#04",
    title: "Music Recognizer",
    description: "AI-powered music recognition tool that identifies tracks from audio samples.",
    date: "Mar 2026",
    tags: ["Python", "AI", "Audio"],
    category: "tool",
    links: { github: "https://github.com/alexhenderson555/music-recognizer" },
    aiTools: ["Cursor", "Claude"],
  },
  {
    id: "lichess-pip",
    number: "#03",
    title: "Lichess PiP",
    description: "Picture-in-picture viewer for Lichess games. Watch chess while you work.",
    date: "Mar 2026",
    tags: ["TypeScript", "Browser Extension"],
    category: "tool",
    links: { github: "https://github.com/alexhenderson555/lichess-pip" },
    aiTools: ["Cursor"],
  },
  {
    id: "nearby-routes",
    number: "#02",
    title: "NearbyRoutes",
    description: "Find walking and cycling routes near your location with smart filtering.",
    date: "Feb 2026",
    tags: ["React", "Maps", "API"],
    category: "web",
    links: { demo: "#", github: "https://github.com/alexhenderson555/nearby-routes" },
    aiTools: ["Cursor", "ChatGPT"],
  },
  {
    id: "meetpoint",
    number: "#01",
    title: "MeetPoint",
    description: "Calculate the optimal meeting point for a group of people on a map.",
    date: "Feb 2026",
    tags: ["React", "Geolocation"],
    category: "web",
    links: { demo: "#", github: "https://github.com/alexhenderson555/meetpoint" },
    aiTools: ["Cursor", "Claude"],
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "building-with-cursor",
    title: "How I Build Everything with Cursor AI",
    excerpt: "My workflow for turning ideas into working projects using AI-assisted development.",
    date: "Mar 12, 2026",
    isoDate: "2026-03-12",
    readingTime: "5 min",
    tags: ["AI", "Workflow", "Cursor"],
  },
  {
    slug: "music-and-code",
    title: "Music & Code: Creative Process",
    excerpt: "How making music and writing code share the same creative DNA.",
    date: "Feb 28, 2026",
    isoDate: "2026-02-28",
    readingTime: "4 min",
    tags: ["Music", "Creative"],
  },
  {
    slug: "building-music-recognizer",
    title: "Building a Music Recognizer with Python",
    excerpt: "How I built a Shazam-like tool that identifies tracks from system audio in real time.",
    date: "Feb 15, 2026",
    isoDate: "2026-02-15",
    readingTime: "6 min",
    tags: ["Python", "Audio", "Project"],
  },
  {
    slug: "personal-lab-website",
    title: "Why Every Developer Needs a Personal Lab",
    excerpt: "A portfolio is static. A lab is alive. Here's why I built this site as a living workspace.",
    date: "Jan 20, 2026",
    isoDate: "2026-01-20",
    readingTime: "3 min",
    tags: ["Web", "Career", "Philosophy"],
  },
];

import tracksData from "@/data/tracks.json";

const MUSIC_BASE = process.env.NEXT_PUBLIC_MUSIC_URL || "/music";

export const TRACKS: Track[] = (tracksData as Track[]).map((t) => ({
  ...t,
  src: t.src ? `${MUSIC_BASE}/${t.src.replace(/^\/music\//, "")}` : undefined,
}));

export const RECOGNIZED_TRACK_COUNT = TRACKS.length;

export const SKILLS = [
  "TypeScript", "React", "Next.js", "Python", "Tailwind CSS",
  "Node.js", "Git", "Cursor AI", "Claude", "Figma",
] as const;
