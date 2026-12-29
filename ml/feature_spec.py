"""Pure-Python mirror of docs/ml-notes.md pilot feature spec v1."""

from __future__ import annotations

from math import hypot, isfinite
from typing import Any

FEATURE_SIZE = 131
LANDMARK_COUNT = 21
MIN_PALM_SCALE = 1e-4
MIN_HANDEDNESS_SCORE = 0.5


def extract_features(width: float, height: float, hands: list[dict[str, Any]]) -> list[float] | None:
    if not isfinite(width) or not isfinite(height) or width <= 0 or height <= 0 or len(hands) > 2:
        return None

    output = [0.0] * FEATURE_SIZE
    if not hands:
        return output

    slots: dict[str, tuple[float, tuple[float, float, float], list[tuple[float, float, float]]]] = {}
    for hand in hands:
        side = hand.get("handedness")
        score = hand.get("score")
        raw_points = hand.get("landmarks")
        if (
            side not in ("Left", "Right")
            or not isinstance(score, (int, float))
            or not isfinite(score)
            or score < MIN_HANDEDNESS_SCORE
        ):
            return None
        if not isinstance(raw_points, list) or len(raw_points) != LANDMARK_COUNT or side in slots:
            return None

        points: list[tuple[float, float, float]] = []
        for point in raw_points:
            if isinstance(point, dict):
                x, y, z = point.get("x"), point.get("y"), point.get("z")
            elif isinstance(point, (list, tuple)) and len(point) == 3:
                x, y, z = point
            else:
                return None
            if not all(isinstance(value, (int, float)) and isfinite(value) for value in (x, y, z)):
                return None
            points.append((float(x), float(y) * height / width, float(z)))

        wrist = points[0]
        palm_base = points[9]
        scale = hypot(palm_base[0] - wrist[0], palm_base[1] - wrist[1], palm_base[2] - wrist[2])
        if not isfinite(scale) or scale < MIN_PALM_SCALE:
            return None

        relative = [
            ((x - wrist[0]) / scale, (y - wrist[1]) / scale, (z - wrist[2]) / scale)
            for x, y, z in points
        ]
        slots[side] = (scale, wrist, relative)

    for side, offset, presence_index in (("Left", 0, 126), ("Right", 63, 127)):
        slot = slots.get(side)
        if slot is None:
            continue
        output[presence_index] = 1.0
        for index, point in enumerate(slot[2]):
            output[offset + index * 3 : offset + index * 3 + 3] = point

    left = slots.get("Left")
    right = slots.get("Right")
    if left is not None and right is not None:
        scale = (left[0] + right[0]) / 2
        output[128] = (right[1][0] - left[1][0]) / scale
        output[129] = (right[1][1] - left[1][1]) / scale
        output[130] = (right[1][2] - left[1][2]) / scale

    return output
