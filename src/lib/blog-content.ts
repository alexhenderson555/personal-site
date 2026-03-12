export interface BlogPostFull {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readingTime: string;
  tags: string[];
  content: string;
}

export const BLOG_CONTENT: BlogPostFull[] = [
  {
    slug: "building-with-cursor",
    title: "How I Build Everything with Cursor AI",
    excerpt:
      "My workflow for turning ideas into working projects using AI-assisted development.",
    date: "Mar 12, 2026",
    isoDate: "2026-03-12",
    readingTime: "5 min",
    tags: ["AI", "Workflow", "Cursor"],
    content: `
## The Shift

A year ago I wrote every line of code by hand. Today, 90% of my projects start with a conversation. Not with a colleague — with an AI agent inside my editor.

I use **Cursor** as my primary IDE. It's VS Code under the hood, but with an AI layer that changes how I think about building software. Here's my actual workflow.

## Step 1: Start with a Vision Document

Before I write any code, I write a plain-English document describing what I want to build. I keep these in an \`ai-docs/\` folder:

- **vision.md** — what the project does, who it's for, what pages/features it has
- **style-guide.md** — colors, fonts, spacing, component patterns
- **screens/** — ASCII wireframes for each page

This isn't documentation for humans. It's context for the AI. When I reference these files in chat, the agent understands the full picture.

## Step 2: Rules, Agents, and Commands

Cursor supports **.cursor/rules/** files — persistent instructions that shape how the AI writes code. I set up:

- **general.mdc** — coding standards (TypeScript strict, no \`any\`, conventional commits)
- **design.mdc** — design tokens and component patterns
- **project-structure.mdc** — where files go

I also create **subagents** — specialized prompts for different tasks:
- **/implementer** — builds features following project conventions
- **/reviewer** — reviews code quality (read-only)
- **/designer** — focuses on visual polish and animations

## Step 3: Plan Mode First

For any non-trivial feature, I switch to **Plan mode**. Instead of jumping into code, the agent:

1. Analyzes the codebase
2. Proposes a plan (which files to create/modify)
3. Asks clarifying questions
4. Waits for my approval before executing

This catches bad assumptions early. Once I approve, I switch to Agent mode and let it execute.

## Step 4: Iterate Fast with Checkpoints

Every change creates a checkpoint. If the agent goes down a wrong path, I revert to the last good state with one click — no git gymnastics needed.

I typically go through 5-10 iterations per feature:
1. Build the skeleton
2. Review, adjust
3. Polish the UI
4. Review again
5. Ship

## What I've Built This Way

- **Music Recognizer** — a Python app that identifies songs from system audio using Shazam's algorithm
- **Lichess PiP** — a browser extension for picture-in-picture chess viewing
- **NearbyRoutes** — a React app for finding local walking routes
- **This very website** — built from scratch in a single session

## The Honest Take

AI doesn't replace thinking. It replaces typing. I still make every architectural decision, every design choice, every UX tradeoff. But the mechanical work — scaffolding, boilerplate, CSS tweaking, data formatting — that's where AI saves hours.

The key insight: **the better your instructions, the better the output.** Writing clear vision docs and rules isn't busywork — it's the actual engineering. The code is just the artifact.

## My Setup

- **Editor**: Cursor (VS Code fork)
- **AI Model**: Claude (via Cursor's built-in integration)
- **Rules**: Custom .mdc files for each project
- **Version Control**: Git with conventional commits
- **Deploy**: Vercel

If you're still writing every line by hand, you're not slower — you're just spending time on the wrong things.
`,
  },
  {
    slug: "music-and-code",
    title: "Music & Code: Creative Process",
    excerpt:
      "How making music and writing code share the same creative DNA.",
    date: "Feb 28, 2026",
    isoDate: "2026-02-28",
    readingTime: "4 min",
    tags: ["Music", "Creative"],
    content: `
## Two Screens, Same Energy

I have two monitors. One usually has a code editor. The other has a DAW, a DJ set recording, or a YouTube mix playing. These aren't separate worlds — they're the same creative process wearing different clothes.

## Patterns All the Way Down

Music is patterns. A four-on-the-floor kick drum is a loop. A chord progression is a data structure. A song arrangement is an algorithm: intro → build → drop → breakdown → build → drop → outro.

Code is the same. Functions repeat. Components compose. State machines transition. When I'm building a UI, I think in rhythm — spacing, repetition, variation, contrast.

The best electronic music producers think like engineers. The best software engineers think like artists.

## Deep Work Needs a Soundtrack

I can't code in silence. My brain needs a low-level audio stream to stay in flow. Not podcasts — that's language, and language competes with code. Music, specifically instrumental electronic music, fills the space without stealing attention.

My recognizer has logged **545 unique tracks** from my coding sessions. That's not a playlist — it's a map of my creative states:

- **Deep house** (Da Africa Deep, Tripolism) → deep focus, architecture work
- **Progressive** (&ME, Disclosure) → UI building, visual polish
- **Ambient/melodic** (Caribou, Ben Böhmer) → writing, documentation
- **High energy** (Alok, CamelPhat) → fixing bugs under deadline

## Building the Music Recognizer

I built a tool that listens to my system audio and identifies tracks in real time. It started as a personal itch — I'd hear a great track during a DJ set and forget the name by the time I could search for it.

The tech stack:
- **Python** for the core recognizer
- **Shazam's audio fingerprinting** algorithm (via ShazamAPI)
- **SQLite** for storing recognized tracks
- **Excel export** for sharing playlists
- **Tkinter** for a minimal GUI

It runs in my system tray. When I hear something good, it's already been identified and saved.

## The Creative Loop

Whether I'm writing a function or a melody, the process is identical:

1. **Start with feeling** — what's the vibe? What problem am I solving?
2. **Lay the foundation** — basic structure, skeleton, rhythm
3. **Layer details** — polish, effects, edge cases
4. **Step back** — does this feel right? Does it flow?
5. **Iterate** — adjust, refine, repeat

Code reviews are mixing sessions. Refactoring is remixing. Deployment is pressing release.

## Why This Matters

I'm not saying every developer should make music (though you should try). I'm saying creativity is transferable. The patterns you learn in one domain unlock insights in another.

My music taste shaped my design sense. Dark, minimal, rhythmic. That's why this website looks the way it does — it's the visual equivalent of a late-night deep house set.
`,
  },
  {
    slug: "building-music-recognizer",
    title: "Building a Music Recognizer with Python",
    excerpt:
      "How I built a Shazam-like tool that identifies tracks from system audio in real time.",
    date: "Feb 15, 2026",
    isoDate: "2026-02-15",
    readingTime: "6 min",
    tags: ["Python", "Audio", "Project"],
    content: `
## The Problem

You're listening to a DJ set on YouTube. A track drops and you think "what is this?" By the time you pause, open Shazam on your phone, and hold it to the speaker — the track has changed.

I wanted something that runs in the background, listens to whatever my computer is playing, and automatically identifies every track. No manual intervention.

## The Architecture

The system has four parts:

### 1. Audio Capture

Windows has a concept called "loopback audio" — you can record whatever is coming out of the speakers. I use **PyAudioWPatch** (a fork of PyAudio that supports WASAPI loopback):

The capture runs in a background thread, grabbing 6-second chunks of audio at regular intervals.

### 2. Audio Fingerprinting

Each audio chunk gets sent to Shazam's recognition algorithm. I use the **ShazamAPI** Python library which implements the same fingerprinting that the Shazam app uses:

- Convert raw audio to WAV format
- Generate audio fingerprint (spectral analysis)
- Send fingerprint to Shazam's servers
- Get back track metadata: title, artist, album, links

If Shazam doesn't recognize it (common with obscure tracks), I fall back to **AudD** as a secondary API.

### 3. Deduplication

When you're listening to a 7-minute track, the recognizer will identify it multiple times. I use a simple pending/confirmed system:

- First recognition → mark as "pending"
- Second recognition of same track → mark as "confirmed" and save
- Different track recognized → discard pending, start new

This eliminates false positives and avoids duplicates.

### 4. Storage & Export

Confirmed tracks go into:
- **SQLite database** — fast lookups, deduplication by title+artist
- **Excel file** — formatted spreadsheet with links to Spotify, SoundCloud, YouTube Music

## The GUI

I built a minimal Tkinter GUI with a dark theme (matching my IDE aesthetic):

- Real-time display of currently playing track
- History of all recognized tracks with clickable streaming links
- System tray integration — runs quietly in the background
- Delete/dismiss controls for false positives

## Set Analyzer Mode

The coolest feature: **Set Analyzer**. Give it a YouTube URL of a DJ set, and it:

1. Downloads the audio using yt-dlp
2. Splits it into segments
3. Runs Shazam on each segment
4. Outputs a timestamped tracklist

I've used this to create tracklists for sets that have no tracklist posted online.

## Stats After One Month

- **545 unique tracks** recognized
- **~3,000 total recognitions** (before deduplication)
- Primary genres: deep house, afro house, melodic techno, progressive
- Most recognized artist: Da Africa Deep (the man is everywhere)
- Weirdest recognition: Bach's Passacaglia in C Minor during a Keinemusik set (it was a sample)

## What I Learned

1. **Audio APIs on Windows are painful.** WASAPI loopback is the only reliable way to capture system audio, and the Python bindings are fragile.
2. **Shazam is remarkably good** at identifying tracks even with background noise, EQ changes, and DJ mixing.
3. **The 80/20 rule applies.** The core recognizer took a day. The GUI, edge cases, and polish took a week.
4. **Build tools you actually use.** This isn't a portfolio project — I run it every day. That's the best motivation.

## Try It Yourself

The full source is on [GitHub](https://github.com/alexhenderson555/music-recognizer). You'll need a free AudD API token (300 requests/day) and Python 3.10+.
`,
  },
  {
    slug: "personal-lab-website",
    title: "Why Every Developer Needs a Personal Lab",
    excerpt:
      "A portfolio is static. A lab is alive. Here's why I built this site as a living workspace.",
    date: "Jan 20, 2026",
    isoDate: "2026-01-20",
    readingTime: "3 min",
    tags: ["Web", "Career", "Philosophy"],
    content: `
## Portfolio vs. Lab

A portfolio says "look what I did." A lab says "look what I'm doing."

Most developer portfolios are graveyards. Beautiful, static graveyards. You visit once, see three projects from 2022, and never return. There's no life, no rhythm, no reason to come back.

A lab is different. It's a living workspace. Projects get added, updated, sometimes removed. There's music playing. Blog posts appear. It reflects who you are *right now*, not who you were when you last updated your resume.

## What Makes a Lab

1. **It's always changing.** New projects, new posts, new ideas. The date in the header isn't decoration — it's a statement that this space is alive.

2. **It shows process, not just results.** Blog posts about how you built things, what you learned, what failed. The journey matters more than the destination.

3. **It has personality.** Music taste, design choices, writing voice — these are signals. They tell visitors who you are faster than any "About Me" paragraph.

4. **It's useful to you.** This isn't just for visitors. My lab has a music player I actually use while coding. The blog is where I organize my thoughts. The project list is my own reference.

## The Technical Approach

This site is built with:
- **Next.js 15** — App Router, server components, great DX
- **Tailwind CSS** — utility-first, consistent design tokens
- **Framer Motion** — subtle animations that make it feel alive
- **Spotify embed** — real music, not just a track list
- **Vercel** — deploy on push, zero config

The design is inspired by two sites I admire:
- **shawnlukas.com** — the "lab" aesthetic, grid overlays, bold typography, music integration
- **lucasporterbakker.com** — bento grid layout, info-dense but clean

I didn't copy either. I took the principles — dark, minimal, technical, alive — and made something that fits me.

## The AI Angle

Every project on this site was built with AI assistance. That's not a gimmick — it's the point. I'm exploring what's possible when you treat AI as a creative partner, not just a code generator.

The site itself was built in a single Cursor session. Not because AI is magic, but because I'd already done the thinking: vision doc, design system, wireframes. The AI just executed.

## Start Yours

You don't need a domain. You don't need a perfect design. You need a folder, a framework, and something to say.

Start messy. Ship fast. Iterate forever. That's what a lab is for.
`,
  },
];
