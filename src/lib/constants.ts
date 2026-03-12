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

export const TRACKS: Track[] = [
  { id: "1", title: "Reach", artist: "Jager", duration: "6:12" },
  { id: "2", title: "Personal", artist: "Da Africa Deep & Kali Mija", duration: "7:03" },
  { id: "3", title: "Swim (Mixed)", artist: "Tripolism", duration: "5:48" },
  { id: "4", title: "Digging Deeper", artist: "Alison Goldfrapp & Claptone", duration: "6:34" },
  { id: "5", title: "Wake Me Up", artist: "RBOR", duration: "4:22" },
  { id: "6", title: "Too Many Roads (Fahlberg Remix)", artist: "Jessica Brankka", duration: "7:15" },
  { id: "7", title: "White Noise", artist: "Disclosure ft. AlunaGeorge", duration: "4:58" },
  { id: "8", title: "Sonnenschiff", artist: "Alain Grasselli", duration: "6:41" },
  { id: "9", title: "Manna (Mixed)", artist: "Arabic Piano", duration: "5:33" },
  { id: "10", title: "Can't Do Without You", artist: "Caribou", duration: "5:07" },
  { id: "11", title: "Hey Hey", artist: "Dennis Ferrer", duration: "6:20" },
  { id: "12", title: "Get It Together", artist: "Drake ft. Black Coffee & Jorja Smith", duration: "5:45" },
  { id: "13", title: "Cape Coast", artist: "&ME", duration: "7:30" },
  { id: "14", title: "Burn Me Down", artist: "millforlife & TWINNS", duration: "4:48" },
  { id: "15", title: "All I Need", artist: "TIFI & Singhara", duration: "5:12" },
  { id: "16", title: "Angiru", artist: "Brian David", duration: "6:55" },
];

// Replace with your own Spotify playlist ID
// Create a playlist on Spotify with your fav tracks, then grab the ID from the share URL:
// https://open.spotify.com/playlist/THIS_IS_THE_ID?si=...
export const SPOTIFY_PLAYLIST_ID = "37i9dQZF1DX2TRYkJECvfC";

export const RECOGNIZED_TRACK_COUNT = 545;

export const SKILLS = [
  "TypeScript", "React", "Next.js", "Python", "Tailwind CSS",
  "Node.js", "Git", "Cursor AI", "Claude", "Figma",
] as const;
