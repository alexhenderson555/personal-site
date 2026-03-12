export interface Project {
  id: string;
  number: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  category: "web" | "tool" | "bot" | "game" | "music" | "other";
  links: {
    demo?: string;
    github?: string;
  };
  image?: string;
  screenshots?: string[];
  aiTools: string[];
  content?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readingTime: string;
  tags: string[];
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  src?: string;
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}
