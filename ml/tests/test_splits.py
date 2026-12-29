import unittest

from ml.splits import group_split, sample_groups
from ml.train_pilot import split_dataset


class GroupSplitTest(unittest.TestCase):
    def test_split_is_deterministic_disjoint_and_keeps_groups_intact(self) -> None:
        groups = ["s1"] * 7 + ["s2"] * 5 + ["s3"] * 4 + ["s4"] * 3 + ["s5"] * 2
        first = group_split(groups, seed=42)
        second = group_split(groups, seed=42)
        self.assertEqual(first, second)

        train, validation, test = first
        all_indices = set(train) | set(validation) | set(test)
        self.assertEqual(all_indices, set(range(len(groups))))
        self.assertFalse(set(train) & set(validation))
        self.assertFalse(set(train) & set(test))
        self.assertFalse(set(validation) & set(test))
        self.assertTrue(train)
        self.assertTrue(validation)
        self.assertTrue(test)

        split_groups = [{groups[index] for index in split} for split in first]
        self.assertFalse(split_groups[0] & split_groups[1])
        self.assertFalse(split_groups[0] & split_groups[2])
        self.assertFalse(split_groups[1] & split_groups[2])
        self.assertEqual(len(set().union(*split_groups)), 5)
        # Largest group should land in train (largest target share).
        self.assertIn("s1", split_groups[0])

    def test_rejects_too_few_groups_or_invalid_group_values(self) -> None:
        with self.assertRaises(ValueError):
            group_split(["a", "a", "b", "b"], seed=1)
        with self.assertRaises(ValueError):
            group_split(["a", "a", "", "b", "c", "c"], seed=1)
        with self.assertRaises(ValueError):
            group_split(["a", "a", "b", "c"], seed=1, train_fraction=0.5, validation_fraction=0.2, test_fraction=0.2)

    def test_extracts_required_group_fields(self) -> None:
        samples = [{"signerId": "s1", "sessionId": "sesi-1"}, {"signerId": "s2"}]
        self.assertEqual(sample_groups(samples, "signerId"), ["s1", "s2"])
        with self.assertRaises(ValueError):
            sample_groups(samples, "sessionId")

    def test_train_pilot_split_dataset_uses_groups_or_reports_legacy(self) -> None:
        samples = [
            {"label": "A", "signerId": "s1"},
            {"label": "B", "signerId": "s2"},
            {"label": "A", "signerId": "s3"},
            {"label": "B", "signerId": "s1"},
        ]
        indices, method, field, warning = split_dataset(samples, "signer")
        self.assertEqual(method, "group-signerId-v1")
        self.assertEqual(field, "signerId")
        self.assertIn("never span", warning)
        self.assertEqual(len(set(indices[0]) | set(indices[1]) | set(indices[2])), 4)

        legacy = [
            {"label": "A", "signerId": "s1"},
            {"label": "A", "signerId": "s1"},
            {"label": "B", "signerId": "s1"},
        ]
        with self.assertRaises(ValueError):
            split_dataset(legacy, "session")
        with self.assertRaises(ValueError):
            split_dataset(legacy, "signer")


if __name__ == "__main__":
    unittest.main()
