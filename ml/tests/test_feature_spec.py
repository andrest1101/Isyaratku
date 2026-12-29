import json
import unittest
from pathlib import Path

from ml.feature_spec import extract_features
from ml.validate_dataset import validate_dataset


ROOT = Path(__file__).resolve().parents[2]
FIXTURE = ROOT / "src" / "features" / "translator" / "domain" / "__tests__" / "fixtures" / "features-v1.json"


class FeatureSpecGoldenTest(unittest.TestCase):
    def test_shared_golden_vectors(self) -> None:
        fixture = json.loads(FIXTURE.read_text(encoding="utf-8"))
        self.assertEqual(fixture["specVersion"], "1.0-pilot")

        for case in fixture["cases"]:
            with self.subTest(case=case["name"]):
                input_data = case["input"]
                actual = extract_features(
                    input_data["width"], input_data["height"], input_data["hands"]
                )
                self.assertIsNotNone(actual)
                assert actual is not None
                expected = [0.0] * fixture["vectorLength"]
                for index, value in case["expectedNonZero"].items():
                    expected[int(index)] = value
                self.assertEqual(len(actual), 131)
                for index, (actual_value, expected_value) in enumerate(zip(actual, expected)):
                    self.assertAlmostEqual(actual_value, expected_value, delta=1e-6, msg=f"index {index}")

    def test_python_accepts_collector_landmark_objects(self) -> None:
        left_points = [{"x": 0.0, "y": 0.0, "z": 0.0} for _ in range(21)]
        left_points[9] = {"x": 1.0, "y": 0.0, "z": 0.0}
        right_points = [{"x": 0.5, "y": 0.0, "z": 0.0} for _ in range(21)]
        right_points[9] = {"x": 1.5, "y": 0.0, "z": 0.0}
        result = extract_features(
            640,
            480,
            [
                {"handedness": "Left", "score": 0.9, "landmarks": left_points},
                {"handedness": "Right", "score": 0.9, "landmarks": right_points},
            ],
        )
        self.assertIsNotNone(result)
        assert result is not None
        self.assertEqual(result[126:128], [1.0, 1.0])
        self.assertEqual(result[128], 0.5)


class DatasetValidationTest(unittest.TestCase):
    def test_validates_collector_schema_and_rejects_bad_conditions_or_signer(self) -> None:
        points = [{"x": 0.0, "y": 0.0, "z": 0.0} for _ in range(21)]
        points[9] = {"x": 1.0, "y": 0.0, "z": 0.0}
        hands = [{"handedness": "Left", "score": 0.9, "landmarks": points}]
        features = extract_features(640, 480, hands)
        self.assertIsNotNone(features)
        data = {
            "schemaVersion": "1.0-pilot",
            "signSystem": "bisindo",
            "trainingAllowed": False,
            "samples": [
                {
                    "schemaVersion": "1.0-pilot",
                    "label": "A",
                    "labelStatus": "needs_owner_content",
                    "signerId": "pilot-01",
                    "conditions": {"light": "terang", "distance": "dekat", "background": "polos"},
                    "frame": {"width": 640, "height": 480},
                    "hands": hands,
                    "features": features,
                }
            ],
        }
        self.assertEqual(validate_dataset(data), [])

        # Ekspor baru dengan sessionId valid tetap lolos; format salah ditolak.
        data["samples"][0]["sessionId"] = "sesi-uji-0001"
        self.assertEqual(validate_dataset(data), [])
        data["samples"][0]["sessionId"] = "ID TIDAK VALID"
        self.assertTrue(any("sessionId" in error for error in validate_dataset(data)))
        del data["samples"][0]["sessionId"]

        data["samples"][0]["signerId"] = "Nama Lengkap"
        data["samples"][0]["conditions"]["light"] = "unknown"
        errors = validate_dataset(data)
        self.assertTrue(any("signerId" in error for error in errors))
        self.assertTrue(any("conditions.light" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
