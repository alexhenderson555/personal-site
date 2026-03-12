import type { Project } from "./types";

export interface ProjectWithContent extends Project {
  content: string;
  readingTime: string;
}

export const PROJECT_CONTENT: Record<string, { content: string; readingTime: string }> = {
  "music-recognizer": {
    readingTime: "5 min",
    content: `
## The Problem

You're listening to a DJ set on YouTube. A track drops and you think "what is this?" By the time you pause, open Shazam on your phone, and hold it to the speaker -- the track has changed.

I wanted something that runs in the background, listens to whatever my computer is playing, and automatically identifies every track. No manual intervention.

## How It Works

The system captures audio directly from the sound card using **WASAPI loopback** -- a Windows API that lets you record whatever is coming out of the speakers, including audio routed through Bluetooth headphones. Every few seconds it grabs a short audio chunk and sends it to Shazam's recognition API.

### Audio Fingerprinting

Each audio chunk gets processed through Shazam's algorithm:

1. Convert raw audio to WAV format
2. Generate a spectral fingerprint of the audio
3. Send the fingerprint to Shazam's servers
4. Get back track metadata: title, artist, album, and streaming links

### Smart Deduplication

When you're listening to a 7-minute track, the recognizer identifies it multiple times. I use a pending/confirmed system:

- First recognition -- mark as "pending"
- Second recognition of the same track -- mark as "confirmed" and save
- Different track recognized -- discard pending, start new

This eliminates false positives and avoids duplicates.

### Storage & Export

Confirmed tracks go into a **SQLite database** with links to Spotify, SoundCloud, and YouTube Music. The entire library can be exported to Excel.

## Set Analyzer

The standout feature. Give it a YouTube URL of a DJ set, and it:

1. Downloads the audio using **yt-dlp**
2. Splits it into overlapping segments
3. Runs Shazam on each segment
4. Outputs a timestamped tracklist

I've used this to create tracklists for sets that have no tracklist posted online.

## The Interface

A minimal Tkinter GUI with a dark theme:

- Real-time display of the currently playing track
- Full history with clickable streaming links
- System tray integration -- runs quietly in the background
- Windows toast notifications when a new track is identified

## Tech Stack

- **Python** -- core language
- **PyAudioWPatch** -- WASAPI loopback audio capture
- **ShazamAPI** -- audio fingerprinting (no API key needed)
- **SQLite** -- local track database
- **yt-dlp** -- YouTube audio download for Set Analyzer
- **pystray + Tkinter** -- GUI and system tray
- **win10toast** -- Windows notifications

## Stats

After a month of daily use, the recognizer has logged **331 unique tracks** -- primarily deep house, afro house, melodic techno, and progressive. The most recognized artist? Da Africa Deep. The man is everywhere.

All 331 tracks are now playable directly on this website via the native music player.
`,
  },

  "lichess-pip": {
    readingTime: "3 min",
    content: `
## The Idea

I play chess on Lichess. I also work. These two activities don't mix well -- unless you can watch a game in a tiny floating window while your code compiles.

Lichess PiP is a browser extension that puts the Lichess chess board into a **Picture-in-Picture window** -- the same floating mini-player that YouTube uses for videos, but for a live chess game.

## How Picture-in-Picture Works for DOM

Most people know PiP from video players. But Chrome 116+ introduced the **Document Picture-in-Picture API**, which lets you move any DOM elements into a floating window -- not just video.

The extension waits for a Lichess game page to load, then:

1. Detects the \`.round__app\` container (the board + clocks)
2. Injects a PiP button into the interface
3. On click, opens a Document PiP window
4. Moves the actual board DOM into the floating window
5. Copies all Lichess stylesheets and piece themes into the PiP document

Because it moves the real DOM (not a screenshot or canvas), everything stays interactive -- you can see moves in real time, watch the clocks tick, and even use the "New opponent" button.

## Technical Challenges

### Stylesheet Copying

Lichess loads a lot of CSS dynamically. The extension iterates through all stylesheets on the page and re-injects them into the PiP document. It also handles piece and board background images by reading computed styles and applying them explicitly.

### Clock Synchronization

The clocks in the PiP window need to stay in sync with the main page. A **MutationObserver** watches for clock changes and mirrors them to the floating window, including the running/low-time visual states.

### Manifest V3

The extension uses Chrome's latest **Manifest V3** format -- no background scripts, just a content script that activates on \`lichess.org\` pages.

## Tech Stack

- **JavaScript** -- pure vanilla, no framework
- **Document Picture-in-Picture API** -- Chrome/Edge 116+
- **MutationObserver** -- DOM change detection
- **Chrome Extension Manifest V3**

## Usage

Install the extension, open any Lichess game, click the PiP button. The board pops out into a floating window that stays on top of all other windows. Resize it, move it to a corner, and keep working.
`,
  },

  "nearby-routes": {
    readingTime: "4 min",
    content: `
## The Concept

You're in a new city (or bored in your own) and want to find interesting places nearby -- a park, a viewpoint, a good coffee spot. Google Maps shows you a list. NearbyRoutes shows you a **route** that connects them.

The app finds attractions, cafes, parks, and shops near your location and builds walking routes between them, displayed on an interactive map with turn-by-turn directions.

## Architecture

NearbyRoutes is a native **Android app** built with Kotlin and Jetpack Compose.

### Place Discovery

The app queries multiple APIs to find interesting places nearby:

- **Overpass API** -- queries OpenStreetMap for tagged places (cafes, parks, viewpoints, shops)
- **OpenTripMap API** -- curated tourist attractions and points of interest
- **Yandex Places API** -- additional local business data

Results are deduplicated and categorized into groups: attractions, food & drink, nature, shopping, and more.

### Map & Routing

Places are displayed on a **Yandex MapKit** map. When you select a destination, the app calculates a walking route using Yandex's routing engine and displays it with turn-by-turn directions.

### Configurable Search

A settings screen lets you adjust:

- **Search radius** -- from 1 km to 15 km
- **Place categories** -- filter what types of places to show
- **Transportation mode** -- walking or cycling

## Tech Stack

- **Kotlin** -- Android native
- **Jetpack Compose** -- declarative UI with Material 3
- **Yandex MapKit** -- map rendering, search, and routing
- **Retrofit** -- HTTP client for API calls
- **DataStore** -- persistent settings
- **Play Services Location** -- Fused Location Provider for GPS
- **Coil** -- image loading for place photos
- **Overpass, OpenTripMap, Nominatim, OSRM** -- open data and routing APIs

## Design

The UI follows Material 3 guidelines with a clean, map-centric layout. The bottom sheet pattern shows place details without leaving the map view. Animations and transitions make the experience feel fluid.
`,
  },

  meetpoint: {
    readingTime: "4 min",
    content: `
## The Problem

You have 3 friends, each in a different part of the city. Where do you meet? Everyone opens Google Maps and starts suggesting places near themselves. Thirty minutes of "how about..." messages later, you still haven't decided.

MeetPoint solves this by finding the **optimal meeting point** -- the location that minimizes total travel time for everyone.

## How It Works

### Adding Participants

Each person shares their location (via GPS or by entering an address). The app supports 2 to 5 participants.

### Finding the Optimal Point

For 2 people, the algorithm finds the midpoint. For 3 or more, it uses a **grid search**:

1. Calculate the geographic center of mass of all participants
2. Generate a grid of candidate points around the center
3. For each candidate, query the **OSRM Table API** to get travel times from every participant
4. Score each candidate by total travel time
5. Pick the point with the lowest total

The OSRM Table API is key -- it returns a full travel-time matrix in a single request, making the grid search fast even with many candidates.

### Venue Discovery

Once the optimal point is found, the app queries the **Overpass API** for nearby venues:

- Cafes and restaurants
- Parks and public spaces
- Bars and pubs

Each venue shows the estimated travel time from every participant, so the group can pick a place that works for everyone.

## Tech Stack

- **Kotlin** -- Android native
- **Jetpack Compose** -- Material 3 UI
- **OSRM Table API** -- travel-time matrix (open source, no API key)
- **Overpass API** -- venue search via OpenStreetMap
- **Play Services Location** -- geolocation
- **OkHttp** -- HTTP client

## Design Decisions

### No Map SDK

MeetPoint doesn't embed a map. Instead, it shows a clean list of venues with travel times and a "Navigate" button that opens the user's preferred maps app. This keeps the APK small and avoids map SDK licensing.

### Privacy

No accounts, no server, no data collection. All computation happens on-device. API calls go directly to open-source services (OSRM and Overpass) that don't require authentication.

### Grid Search vs. Optimization

I considered using iterative optimization (gradient descent on travel time), but the grid search approach is simpler, more predictable, and fast enough for 5 participants with a 100-point grid.
`,
  },
};
