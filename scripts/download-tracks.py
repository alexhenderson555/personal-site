"""
Download all recognized tracks from the music_recognizer database as 320kbps MP3s.
Generates a tracks.json manifest for the website player.

Usage:
    python scripts/download-tracks.py

Requires: yt-dlp (from music_recognizer venv), ffmpeg
"""

import sqlite3
import json
import os
import sys
import subprocess
import re
import io
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace", line_buffering=True)

os.environ["PYTHONUNBUFFERED"] = "1"

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "recognized_tracks.db")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "music")
MANIFEST_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "tracks.json")
YT_DLP = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "venv", "Scripts", "yt-dlp.exe")
FFMPEG_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "ffmpeg", "ffmpeg-8.0.1-full_build", "bin")
FFPROBE = os.path.join(FFMPEG_DIR, "ffprobe.exe")

MAX_WORKERS = 3


def get_tracks_from_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, title, artist, album FROM tracks ORDER BY id")
    tracks = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return tracks


def get_duration(filepath):
    """Get duration in seconds from an mp3 file using ffprobe."""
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
    """Format seconds as M:SS."""
    m = int(seconds) // 60
    s = int(seconds) % 60
    return f"{m}:{s:02d}"


def sanitize_search(text):
    """Remove characters that confuse yt-dlp search."""
    return re.sub(r'[^\w\s&\'-]', '', text)


def download_track(track, output_dir):
    """Download a single track. Returns (track_dict, success)."""
    track_id = track["id"]
    mp3_path = os.path.join(output_dir, f"{track_id}.mp3")

    if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 10000:
        duration = get_duration(mp3_path)
        return {
            "id": str(track_id),
            "title": track["title"],
            "artist": track["artist"],
            "duration": format_duration(duration) if duration > 0 else "0:00",
            "src": f"/music/{track_id}.mp3"
        }, True

    query = sanitize_search(f"{track['artist']} {track['title']}")
    print(f"  [{track_id}] Downloading: {track['artist']} - {track['title']}", flush=True)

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

        if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 10000:
            duration = get_duration(mp3_path)
            return {
                "id": str(track_id),
                "title": track["title"],
                "artist": track["artist"],
                "duration": format_duration(duration) if duration > 0 else "0:00",
                "src": f"/music/{track_id}.mp3"
            }, True
        else:
            print(f"  [{track_id}] FAILED: file not created or too small", flush=True)
            return None, False

    except subprocess.TimeoutExpired:
        print(f"  [{track_id}] TIMEOUT", flush=True)
        return None, False
    except Exception as e:
        print(f"  [{track_id}] ERROR: {e}", flush=True)
        return None, False


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

    print("Reading database...", flush=True)
    tracks = get_tracks_from_db()
    print(f"Found {len(tracks)} tracks\n", flush=True)

    manifest = []
    success_count = 0
    fail_count = 0

    for i, track in enumerate(tracks):
        try:
            result, ok = download_track(track, OUTPUT_DIR)
            if ok and result:
                manifest.append(result)
                success_count += 1
            else:
                fail_count += 1
        except Exception as e:
            print(f"  [{track['id']}] UNHANDLED ERROR: {e}", flush=True)
            fail_count += 1

        if (i + 1) % 10 == 0:
            print(f"\n--- Progress: {i+1}/{len(tracks)} | OK: {success_count} | Failed: {fail_count} ---\n", flush=True)

    manifest.sort(key=lambda t: int(t["id"]))

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(f"\nDone! {success_count} downloaded, {fail_count} failed", flush=True)
    print(f"Manifest: {MANIFEST_PATH}", flush=True)
    print(f"Audio:    {OUTPUT_DIR}", flush=True)


if __name__ == "__main__":
    main()
