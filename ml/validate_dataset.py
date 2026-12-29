"""Validate a local pilot JSON without uploading or rewriting it."""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from ml.feature_spec import FEATURE_SIZE, LANDMARK_COUNT, extract_features

SCHEMA_VERSION = "1.0-pilot"
LABELS = {*(chr(code) for code in range(ord("A"), ord("Z") + 1)), "netral"}
LIGHT = {"terang", "sedang", "redup", "belum-dinilai"}
DISTANCE = {"dekat", "sedang", "jauh", "belum-dinilai"}
BACKGROUND = {"polos", "ramai", "belum-dinilai"}
SIGNER_ID = re.compile(r"^[a-zA-Z0-9_-]{2,40}$")
SESSION_ID = re.compile(r"^[a-z0-9][a-z0-9-]{3,63}$")


def validate_dataset(data: Any) -> list[str]:
    errors: list[str] = []
    if not isinstance(data, dict):
        return ["root harus berupa object JSON"]
    if data.get("schemaVersion") != SCHEMA_VERSION:
        errors.append(f"schemaVersion harus {SCHEMA_VERSION}")
    if data.get("signSystem") != "bisindo":
        errors.append("signSystem harus bisindo")
    if data.get("trainingAllowed") is not False:
        errors.append("trainingAllowed harus false untuk data pilot")

    samples = data.get("samples")
    if not isinstance(samples, list):
        return errors + ["samples harus berupa array"]
    if not samples:
        errors.append("samples tidak boleh kosong")

    for sample_index, sample in enumerate(samples):
        prefix = f"samples[{sample_index}]"
        if not isinstance(sample, dict):
            errors.append(f"{prefix} harus berupa object")
            continue
        if sample.get("schemaVersion") != SCHEMA_VERSION:
            errors.append(f"{prefix}.schemaVersion tidak cocok")
        if sample.get("label") not in LABELS:
            errors.append(f"{prefix}.label bukan label kandidat yang dikenal")
        if sample.get("labelStatus") != "needs_owner_content":
            errors.append(f"{prefix}.labelStatus harus needs_owner_content")
        signer_id = sample.get("signerId")
        if not isinstance(signer_id, str) or not SIGNER_ID.fullmatch(signer_id):
            errors.append(f"{prefix}.signerId tidak valid")
        # sessionId wajib untuk ekspor baru; file pilot lama tanpa sessionId tetap valid.
        if "sessionId" in sample:
            session_id = sample.get("sessionId")
            if not isinstance(session_id, str) or not SESSION_ID.fullmatch(session_id):
                errors.append(f"{prefix}.sessionId tidak valid")

        conditions = sample.get("conditions")
        if not isinstance(conditions, dict):
            errors.append(f"{prefix}.conditions harus berupa object")
        else:
            if conditions.get("light") not in LIGHT:
                errors.append(f"{prefix}.conditions.light tidak valid")
            if conditions.get("distance") not in DISTANCE:
                errors.append(f"{prefix}.conditions.distance tidak valid")
            if conditions.get("background") not in BACKGROUND:
                errors.append(f"{prefix}.conditions.background tidak valid")

        features = sample.get("features")
        if (
            not isinstance(features, list)
            or len(features) != FEATURE_SIZE
            or not all(isinstance(value, (int, float)) and math.isfinite(value) for value in features)
        ):
            errors.append(f"{prefix}.features harus berisi {FEATURE_SIZE} angka finite")

        frame = sample.get("frame")
        hands = sample.get("hands")
        if not isinstance(frame, dict) or not isinstance(hands, list):
            errors.append(f"{prefix}.frame/hands tidak valid")
            continue
        width, height = frame.get("width"), frame.get("height")
        if (
            not isinstance(width, (int, float))
            or not isinstance(height, (int, float))
            or width <= 0
            or height <= 0
        ):
            errors.append(f"{prefix}.frame harus memiliki width/height positif")
            continue
        if len(hands) > 2:
            errors.append(f"{prefix}.hands maksimal dua")
            continue
        if any(
            not isinstance(hand, dict)
            or not isinstance(hand.get("landmarks"), list)
            or len(hand["landmarks"]) != LANDMARK_COUNT
            for hand in hands
        ):
            errors.append(f"{prefix}.hands harus memuat 21 landmark per tangan")
            continue

        recomputed = extract_features(width, height, hands)
        if recomputed is None:
            errors.append(f"{prefix}.hands gagal ekstraksi fitur (ambigu/degenerate/malformed)")
        elif isinstance(features, list) and len(features) == FEATURE_SIZE and all(
            isinstance(value, (int, float)) and math.isfinite(value) for value in features
        ):
            max_difference = max(abs(float(actual) - expected) for actual, expected in zip(features, recomputed))
            if max_difference > 1e-6:
                errors.append(f"{prefix}.features tidak cocok dengan landmark (max diff {max_difference:.3g})")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Validasi lokal JSON pilot BISINDO")
    parser.add_argument("dataset", type=Path, help="Path ke JSON pilot hasil ekspor")
    args = parser.parse_args()
    try:
        data = json.loads(args.dataset.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        print("Gagal membaca JSON dataset lokal.", file=sys.stderr)
        return 2

    errors = validate_dataset(data)
    if errors:
        print(f"Dataset tidak valid: {len(errors)} masalah")
        for error in errors:
            print(f"- {error}")
        return 1

    samples = data["samples"]
    counts = Counter(sample["label"] for sample in samples)
    signers = {sample["signerId"] for sample in samples}
    sessions = {sample["sessionId"] for sample in samples if "sessionId" in sample}
    legacy_count = sum(1 for sample in samples if "sessionId" not in sample)
    print(
        f"Dataset valid: {len(samples)} sampel, {len(counts)} label, "
        f"{len(signers)} signer, {len(sessions)} sesi"
        + (f" ({legacy_count} sampel lama tanpa sessionId)" if legacy_count else "")
        + "; trainingAllowed=false"
    )
    for label, count in sorted(counts.items()):
        print(f"{label}: {count}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
