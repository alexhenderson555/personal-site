"""
Retry downloading failed tracks with alternative search queries.
Tries multiple query variations per track.
"""

import sqlite3
import json
import os
import sys
import subprocess
import re
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace", line_buffering=True)

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "recognized_tracks.db")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "music")
MANIFEST_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "tracks.json")
YT_DLP = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "venv", "Scripts", "yt-dlp.exe")
FFMPEG_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "ffmpeg", "ffmpeg-8.0.1-full_build", "bin")
FFPROBE = os.path.join(FFMPEG_DIR, "ffprobe.exe")

FAILED_IDS = [41, 44, 47, 53, 62, 72, 84, 87, 89, 95, 135, 160, 173, 232, 256, 269, 271, 279, 308]


def get_duration(filepath):
    try:
        result = subprocess.run(
            [FFPROBE, "-v", "quiet", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", filepath],
            capture_output=True, text=True, timeout=10
        )
        return float(result.stdout.strip())
    except Exception:
        return 0


def format_duration(seconds):
    m = int(seconds) // 60
    s = int(seconds) % 60
    return f"{m}:{s:02d}"


def clean_title(title):
    """Remove remix/mix/edit tags from title."""
    cleaned = re.sub(r'\s*\(Mixed\)', '', title)
    cleaned = re.sub(r'\s*\(Extended Mix\)', '', cleaned)
    cleaned = re.sub(r'\s*\(Radio Edit\)', '', cleaned)
    cleaned = re.sub(r'\s*\[Mixed\]', '', cleaned)
    cleaned = re.sub(r'\s*\(feat\.[^)]*\)', '', cleaned)
    cleaned = re.sub(r'\s*\[feat\.[^\]]*\]', '', cleaned)
    return cleaned.strip()


def simplify_artist(artist):
    """Take only first artist before & or , or feat."""
    simplified = re.split(r'\s*[&,]\s*', artist)[0]
    simplified = re.sub(r'\s*\(.*?\)', '', simplified)
    return simplified.strip()


def sanitize(text):
    return re.sub(r'[^\w\s&\'-]', '', text)


def generate_queries(artist, title):
    """Generate multiple search query variations."""
    queries = []

    # 1. Original
    queries.append(sanitize(f"{artist} {title}"))

    # 2. Cleaned title (no Mix/Extended/feat)
    ct = clean_title(title)
    if ct != title:
        queries.append(sanitize(f"{artist} {ct}"))

    # 3. Simplified artist + clean title
    sa = simplify_artist(artist)
    if sa != artist:
        queries.append(sanitize(f"{sa} {ct}"))
        queries.append(sanitize(f"{sa} {title}"))

    # 4. Just title + first artist word
    queries.append(sanitize(f"{sa} {ct}") if ct != title else sanitize(f"{sa} {title}"))

    # 5. Title only (last resort)
    queries.append(sanitize(ct if ct != title else title))

    # Deduplicate while preserving order
    seen = set()
    unique = []
    for q in queries:
        q = q.strip()
        if q and q not in seen:
            seen.add(q)
            unique.append(q)
    return unique


def try_download(query, mp3_path):
    """Attempt to download with a specific query. Returns True on success."""
    # Remove any leftover partial files
    for ext in ['.webm', '.m4a', '.opus', '.part']:
        p = mp3_path.replace('.mp3', ext)
        if os.path.exists(p):
            os.remove(p)

    try:
        result = subprocess.run(
            [
                YT_DLP,
                f"ytsearch1:{query}",
                "--extract-audio",
                "--audio-format", "mp3",
                "--audio-quality", "0",
                "--postprocessor-args", "ffmpeg:-b:a 320k",
                "--ffmpeg-location", FFMPEG_DIR,
                "--output", mp3_path.replace(".mp3", ".%(ext)s"),
                "--no-playlist",
                "--quiet",
                "--no-warnings",
                "--socket-timeout", "30",
                "--retries", "3",
            ],
            capture_output=True, text=True, timeout=120
        )
        return os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 10000
    except Exception:
        return False


def main():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()

    success = 0
    fail = 0
    results = []

    for track_id in FAILED_IDS:
        c.execute("SELECT id, title, artist FROM tracks WHERE id=?", (track_id,))
        row = c.fetchone()
        if not row:
            print(f"  [{track_id}] NOT FOUND in DB, skipping", flush=True)
            fail += 1
            continue

        title = row["title"]
        artist = row["artist"]
        mp3_path = os.path.join(OUTPUT_DIR, f"{track_id}.mp3")

        if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 10000:
            print(f"  [{track_id}] Already exists, skipping", flush=True)
            duration = get_duration(mp3_path)
            results.append({
                "id": str(track_id),
                "title": title,
                "artist": artist,
                "duration": format_duration(duration) if duration > 0 else "0:00",
                "src": f"/music/{track_id}.mp3"
            })
            success += 1
            continue

        queries = generate_queries(artist, title)
        print(f"\n  [{track_id}] {artist} - {title}", flush=True)
        print(f"    Trying {len(queries)} query variations...", flush=True)

        downloaded = False
        for i, query in enumerate(queries):
            print(f"    Attempt {i+1}: \"{query}\"", flush=True)
            if try_download(query, mp3_path):
                duration = get_duration(mp3_path)
                print(f"    SUCCESS! ({format_duration(duration)})", flush=True)
                results.append({
                    "id": str(track_id),
                    "title": title,
                    "artist": artist,
                    "duration": format_duration(duration) if duration > 0 else "0:00",
                    "src": f"/music/{track_id}.mp3"
                })
                downloaded = True
                success += 1
                break
            else:
                print(f"    Failed", flush=True)

        if not downloaded:
            print(f"    ALL ATTEMPTS FAILED for [{track_id}]", flush=True)
            fail += 1

    conn.close()

    # Update manifest: load existing, merge new results
    if results:
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            manifest = json.load(f)

        existing_ids = {t["id"] for t in manifest}
        for r in results:
            if r["id"] not in existing_ids:
                manifest.append(r)

        manifest.sort(key=lambda t: int(t["id"]))

        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2, ensure_ascii=False)

        print(f"\nManifest updated: {len(manifest)} tracks total", flush=True)

    print(f"\nRetry done! {success} recovered, {fail} still failed", flush=True)


if __name__ == "__main__":
    main()
