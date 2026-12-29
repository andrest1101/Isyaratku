"""Deterministic group splits for leakage-safe evaluation.

Production training/evaluation must split by signer (and optionally by session),
never randomly per frame/sample. This module is pure Python and covered by unit
tests; it does not read or write datasets.
"""

from __future__ import annotations

import random
from collections import Counter

TRAIN_FRACTION = 0.70
VALIDATION_FRACTION = 0.15
TEST_FRACTION = 0.15


def group_split(
    groups: list[str],
    *,
    seed: int,
    train_fraction: float = TRAIN_FRACTION,
    validation_fraction: float = VALIDATION_FRACTION,
    test_fraction: float = TEST_FRACTION,
) -> tuple[list[int], list[int], list[int]]:
    """Split sample indices by group so one group never spans two splits.

    Requires at least three distinct groups and at least one sample per group.
    Fractions must be positive and sum to approximately 1.
    """
    if len(groups) == 0:
        raise ValueError("Daftar grup tidak boleh kosong")
    normalized: list[str] = []
    for index, group in enumerate(groups):
        if not isinstance(group, str) or not group.strip():
            raise ValueError(f"Grup pada indeks {index} harus string tidak kosong")
        normalized.append(group)

    fractions = (train_fraction, validation_fraction, test_fraction)
    if any(not isinstance(value, (int, float)) or value <= 0 for value in fractions):
        raise ValueError("Semua fraksi split harus positif")
    if abs(sum(fractions) - 1.0) > 1e-6:
        raise ValueError("Total fraksi split harus 1.0")

    unique_groups = sorted(set(normalized))
    if len(unique_groups) < 3:
        raise ValueError(
            "Split grup membutuhkan minimal 3 grup independen (mis. 3 signer/sesi) "
            "agar train, validation, dan test tidak kosong"
        )

    group_sizes = Counter(normalized)
    total = len(normalized)
    targets = [total * fraction for fraction in fractions]

    rng = random.Random(seed)
    shuffled = unique_groups.copy()
    rng.shuffle(shuffled)
    # Largest groups first so small splits are not starved by a large group.
    shuffled.sort(key=lambda group: -group_sizes[group])

    split_groups: list[list[str]] = [[], [], []]
    split_counts = [0, 0, 0]

    for group in shuffled:
        size = group_sizes[group]
        # Split kosong selalu diprioritaskan agar ketiga split pasti terisi
        # meskipun total sampel/grup sedikit; setelah itu baru seimbangkan rasio.
        chosen_split = min(
            range(3),
            key=lambda split: (
                0 if split_counts[split] == 0 else 1,
                (split_counts[split] + size) / targets[split],
                split_counts[split],
                split,
            ),
        )
        split_groups[chosen_split].append(group)
        split_counts[chosen_split] += size

    if any(count == 0 for count in split_counts):
        raise ValueError("Setiap split harus berisi minimal satu grup dan satu sampel")

    split_index_sets: list[set[int]] = [set(), set(), set()]
    for split_index, members in enumerate(split_groups):
        member_set = set(members)
        for sample_index, group in enumerate(normalized):
            if group in member_set:
                split_index_sets[split_index].add(sample_index)

    train_set, validation_set, test_set = split_index_sets
    if train_set & validation_set or train_set & test_set or validation_set & test_set:
        raise ValueError("Split grup memiliki indeks yang tumpang tindih")
    if len(train_set | validation_set | test_set) != total:
        raise ValueError("Split grup tidak mencakup seluruh sampel")

    return sorted(train_set), sorted(validation_set), sorted(test_set)


def sample_groups(samples: list[dict[str, object]], field: str) -> list[str]:
    """Extract a required non-empty group field (e.g. signerId/sessionId) from samples."""
    values: list[str] = []
    for index, sample in enumerate(samples):
        value = sample.get(field)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"samples[{index}].{field} wajib diisi untuk split grup")
        values.append(value)
    return values
