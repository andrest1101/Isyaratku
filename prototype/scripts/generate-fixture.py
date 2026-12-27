"""Membuat fixture kamera palsu untuk spike (hanya untuk pengujian lokal).

Sumber gambar: contoh resmi MediaPipe Hand Landmarker
https://storage.googleapis.com/mediapipe-tasks/hand_landmarker/woman_hands.jpg
Gambar tidak di-commit dan tidak dipakai sebagai konten isyarat produk.
"""

from __future__ import annotations

import hashlib
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "test-assets" / "generated"
SOURCE_JPG = OUT_DIR / "woman_hands.jpg"
OUT_Y4M = OUT_DIR / "woman_hands.y4m"
SOURCE_URL = "https://storage.googleapis.com/mediapipe-tasks/hand_landmarker/woman_hands.jpg"
SOURCE_SHA256 = "70cbeb38e198c9862202e0979c21a99b40ca980d3e7b250176c85b1636a40f12"

WIDTH = 480
HEIGHT = 720
FPS = 30
FRAMES = 3


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def download_source() -> None:
    if SOURCE_JPG.exists() and sha256_file(SOURCE_JPG) == SOURCE_SHA256:
        return
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(SOURCE_URL, timeout=60) as response:
        data = response.read()
    digest = hashlib.sha256(data).hexdigest()
    if digest != SOURCE_SHA256:
        raise RuntimeError(f"SHA-256 gambar contoh tidak cocok: {digest}")
    SOURCE_JPG.write_bytes(data)


def make_frame(image: Image.Image) -> bytes:
    rgb = image.convert("RGB").resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    ycbcr = rgb.convert("YCbCr")
    y, cb, cr = ycbcr.split()
    half = (WIDTH // 2, HEIGHT // 2)
    cb = cb.resize(half, Image.Resampling.BILINEAR)
    cr = cr.resize(half, Image.Resampling.BILINEAR)
    return b"FRAME\n" + y.tobytes() + cb.tobytes() + cr.tobytes()


def main() -> None:
    download_source()
    with Image.open(SOURCE_JPG) as source:
        frame = make_frame(source)

    header = f"YUV4MPEG2 W{WIDTH} H{HEIGHT} F{FPS}:1 Ip A1:1 C420jpeg\n".encode("ascii")
    OUT_Y4M.write_bytes(header + frame * FRAMES)
    print(f"Fixture ditulis: {OUT_Y4M} ({OUT_Y4M.stat().st_size} byte)")


if __name__ == "__main__":
    main()
