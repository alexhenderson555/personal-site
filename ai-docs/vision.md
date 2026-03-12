# Project Vision

## What
A personal portfolio/lab website. Part portfolio, part creative playground. Showcases AI-assisted projects, original music, and blog posts. Inspired by the "digital lab" aesthetic of shawnlukas.com but with its own identity.

## Who
Alex -- developer who builds things with AI tools. Audience: potential collaborators, employers, fellow devs, and anyone curious about AI-assisted creation.

## Core Concept
The site feels like a personal digital workspace -- a "lab" where projects, music, and ideas live together. Not a corporate portfolio. It's expressive, technical, and alive.

## Design DNA (inspired by shawnlukas.com, not a copy)
- Deep black background with subtle grid overlay (thin dashed lines creating a technical blueprint feel)
- Bold display typography for section headings (large, striking, possibly with subtle glow or gradient)
- Numbered/indexed items (#01, #02...) giving a systematic, curated feel
- Vertical "SCROLL" indicator on the side for immersion
- Sticky minimal music player at the bottom
- Monochromatic palette with one accent color (blue or a warm tone to differentiate)
- Right-side floating controls/icons
- Smooth scroll between full-viewport sections

## What makes it DIFFERENT from shawnlukas:
- Has a proper navigation with pages (not just a single page)
- Blog section for writing
- Contact page
- More content-rich project pages (not just cards)
- Personal branding (name, bio) more prominent
- Potentially bilingual (EN/RU) later

## Pages

### Home (`/`)
Single-page scroll experience with full-viewport sections:
1. **Hero** -- Name, tagline, subtle animated element. Date in corner. Minimal nav.
2. **Projects** -- Horizontal scrollable cards or grid, numbered (#01-#N), with title + date + description + tags
3. **Music** -- Section header + embedded player or custom player with playlist
4. **Blog teaser** -- Latest 2-3 posts, minimal cards
5. **Footer/Contact** -- Social links, email, minimal sign-off

### Projects (`/projects`)
- Full project listing with filtering
- Each card: number, title, date, description, tech tags, links

### Project Detail (`/projects/[slug]`)
- Hero image/screenshot
- Full description, what AI tools were used, lessons learned
- Tech stack badges
- Demo + GitHub links

### Music (`/music`)
- Full playlist with custom player
- Track list with titles, durations
- Optional: embedded SoundCloud/Spotify or self-hosted

### Blog (`/blog`)
- List of posts, newest first
- Each post: title, date, short excerpt, reading time
- Tags/categories

### Blog Post (`/blog/[slug]`)
- Full article with MDX support
- Code blocks with syntax highlighting
- Share links

### Contact (`/contact`)
- Simple form or just links
- Email, GitHub, LinkedIn, Telegram
- Maybe a short message: "Let's build something together"

## Tech
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- Framer Motion (for scroll animations, section transitions)
- MDX (for blog posts)
- Deployed on Vercel
