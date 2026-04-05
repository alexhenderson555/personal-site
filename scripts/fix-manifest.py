"""
Rebuild tracks.json from DB + all mp3 files on disk.
"""

import sqlite3
import json
import os
import sys
import subprocess
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace", line_buffering=True)

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "recognized_tracks.db")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "music")
MANIFEST_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "tracks.json")
FFPROBE = os.path.join(os.path.dirname(__file__), "..", "..", "music_recognizer", "ffmpeg", "ffmpeg-8.0.1-full_build", "bin", "ffprobe.exe")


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


def main():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT id, title, artist FROM tracks ORDER BY id")
    all_tracks = [dict(r) for r in c.fetchall()]
    conn.close()

    manifest = []
    found = 0
    missing = 0

    for track in all_tracks:
        tid = track["id"]
        mp3_path = os.path.join(OUTPUT_DIR, f"{tid}.mp3")

        if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 10000:
            duration = get_duration(mp3_path)
            manifest.append({
                "id": str(tid),
                "title": track["title"],
                "artist": track["artist"],
                "duration": format_duration(duration) if duration > 0 else "0:00",
                "src": f"/music/{tid}.mp3"
            })
            found += 1
        else:
            missing += 1
            print(f"  Missing: [{tid}] {track['artist']} - {track['title']}", flush=True)

    manifest.sort(key=lambda t: int(t["id"]))

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(f"\nManifest rebuilt: {found} tracks (missing {missing})", flush=True)


if __name__ == "__main__":
    main()
