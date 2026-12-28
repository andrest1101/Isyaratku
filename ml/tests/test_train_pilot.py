import unittest
from pathlib import Path

from ml.train_pilot import calculate_metrics, run_training, stratified_split


class StratifiedSplitTest(unittest.TestCase):
    def test_split_is_deterministic_disjoint_and_keeps_each_class(self) -> None:
        labels = ["A"] * 10 + ["B"] * 20 + ["netral"] * 10
        first = stratified_split(labels, seed=17)
        second = stratified_split(labels, seed=17)
        self.assertEqual(first, second)
        train, validation, test = first
        self.assertEqual(len(set(train) | set(validation) | set(test)), len(labels))
        self.assertFalse(set(train) & set(validation))
        self.assertFalse(set(train) & set(test))
        self.assertFalse(set(validation) & set(test))
        for split in first:
            self.assertEqual({labels[index] for index in split}, {"A", "B", "netral"})


class MetricsTest(unittest.TestCase):
    def test_calculates_confusion_precision_recall_and_top1(self) -> None:
        result = calculate_metrics([0, 0, 1, 1], [0, 1, 1, 1], 2)
        self.assertEqual(result["confusionMatrix"], [[1, 1], [0, 2]])
        self.assertEqual(result["top1"], 0.75)
        self.assertEqual(result["perClass"][0]["precision"], 1.0)
        self.assertEqual(result["perClass"][0]["recall"], 0.5)
        self.assertEqual(result["perClass"][1]["precision"], 2 / 3)
        self.assertEqual(result["perClass"][1]["recall"], 1.0)


class TrainingOverrideTest(unittest.TestCase):
    def test_training_requires_explicit_experimental_override(self) -> None:
        with self.assertRaises(PermissionError):
            run_training(
                dataset_path=Path("missing.json"),
                artifacts_dir=Path("artifacts"),
                report_path=Path("report.json"),
                allow_experimental_training=False,
                overwrite=False,
            )


if __name__ == "__main__":
    unittest.main()
