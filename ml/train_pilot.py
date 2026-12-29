"""Train an explicitly authorized, local-only diagnostic pilot model.

This is not a production trainer. It refuses to run without the explicit
``--allow-experimental-training`` flag and never edits the source dataset.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import platform
import random
import shutil
import sys
import types
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ml.splits import group_split, sample_groups
from ml.validate_dataset import validate_dataset

ROOT = Path(__file__).resolve().parent
DEFAULT_DATASET = ROOT / "datasets" / "bisindo" / "pilot-01" / "pilot-01.json"
DEFAULT_ARTIFACTS = ROOT / "experiments" / "pilot-01" / "artifacts"
DEFAULT_REPORT = ROOT / "reports" / "pilot-01-diagnostic.json"
SEED = 20261228
SPLIT_VERSION = "stratified-sample-random-v1"
TRAIN_FRACTION = 0.70
VALIDATION_FRACTION = 0.15
TEST_FRACTION = 0.15


def stratified_split(
    labels: list[str], seed: int = SEED
) -> tuple[list[int], list[int], list[int]]:
    """Deterministic per-label split; diagnostic only, not leakage-safe."""
    grouped: dict[str, list[int]] = {}
    for index, label in enumerate(labels):
        grouped.setdefault(label, []).append(index)

    rng = random.Random(seed)
    train: list[int] = []
    validation: list[int] = []
    test: list[int] = []
    for label in sorted(grouped):
        indices = grouped[label].copy()
        rng.shuffle(indices)
        if len(indices) < 3:
            raise ValueError(f"Kelas {label} membutuhkan minimal 3 sampel untuk split pilot")
        train_count = max(1, math.floor(len(indices) * TRAIN_FRACTION))
        validation_count = max(1, math.floor(len(indices) * VALIDATION_FRACTION))
        test_count = len(indices) - train_count - validation_count
        if test_count < 1:
            test_count = 1
            train_count -= 1
        train.extend(indices[:train_count])
        validation.extend(indices[train_count : train_count + validation_count])
        test.extend(indices[train_count + validation_count :])

    rng.shuffle(train)
    rng.shuffle(validation)
    rng.shuffle(test)
    if len(set(train) | set(validation) | set(test)) != len(labels):
        raise ValueError("Split tidak mencakup seluruh sampel secara unik")
    if set(train) & set(validation) or set(train) & set(test) or set(validation) & set(test):
        raise ValueError("Split memiliki indeks yang tumpang tindih")
    return train, validation, test


def calculate_metrics(
    actual: list[int], predicted: list[int], class_count: int
) -> dict[str, Any]:
    if len(actual) != len(predicted) or not actual:
        raise ValueError("Actual dan predicted harus sama panjang dan tidak kosong")
    confusion = [[0 for _ in range(class_count)] for _ in range(class_count)]
    for truth, prediction in zip(actual, predicted):
        if not (0 <= truth < class_count and 0 <= prediction < class_count):
            raise ValueError("Indeks kelas di luar rentang")
        confusion[truth][prediction] += 1

    per_class: list[dict[str, float | int]] = []
    for class_index in range(class_count):
        true_positive = confusion[class_index][class_index]
        support = sum(confusion[class_index])
        predicted_count = sum(row[class_index] for row in confusion)
        precision = true_positive / predicted_count if predicted_count else 0.0
        recall = true_positive / support if support else 0.0
        f1 = (2 * precision * recall / (precision + recall)) if precision + recall else 0.0
        per_class.append(
            {
                "classIndex": class_index,
                "support": support,
                "predictedCount": predicted_count,
                "precision": precision,
                "recall": recall,
                "f1": f1,
            }
        )

    total = len(actual)
    return {
        "sampleCount": total,
        "top1": sum(a == p for a, p in zip(actual, predicted)) / total,
        "macroPrecision": sum(item["precision"] for item in per_class) / class_count,
        "macroRecall": sum(item["recall"] for item in per_class) / class_count,
        "macroF1": sum(item["f1"] for item in per_class) / class_count,
        "perClass": per_class,
        "confusionMatrix": confusion,
    }


def load_tfjs_converter() -> tuple[str, Any, str]:
    """Load TF.js converter with the repository's documented Windows import shim."""
    workaround = "tidak ada"
    if sys.platform == "win32":
        sys.modules.setdefault(
            "tensorflow_decision_forests",
            types.ModuleType("tensorflow_decision_forests"),
        )
        workaround = "stub import tensorflow_decision_forests (Windows; converter MLP only)"

    import tensorflowjs
    from tensorflowjs.converters import converter

    return tensorflowjs.__version__, converter.convert, workaround


def export_tfjs(model_path: Path, output_dir: Path, convert: Any) -> list[dict[str, Any]]:
    output_dir.mkdir(parents=True, exist_ok=True)
    convert(
        [
            "--input_format=keras",
            "--output_format=tfjs_layers_model",
            str(model_path),
            str(output_dir),
        ]
    )
    model_json = output_dir / "model.json"
    if not model_json.is_file():
        raise RuntimeError("Converter tidak menghasilkan model.json")
    payload = json.loads(model_json.read_text(encoding="utf-8"))
    weight_specs = payload.get("weightsManifest", [])
    files: list[dict[str, Any]] = []
    for group in weight_specs:
        for filename in group.get("paths", []):
            path = output_dir / filename
            if not path.is_file():
                raise RuntimeError(f"Shard TF.js tidak ditemukan: {filename}")
            files.append({"file": filename, "bytes": path.stat().st_size})
    return files


SPLIT_MODES = ("diagnostic-sample", "signer", "session")


def split_dataset(
    samples: list[dict[str, Any]], split_by: str
) -> tuple[tuple[list[int], list[int], list[int]], str, str | None, str]:
    """Return (indices, method, groupField, warning) for the requested split mode."""
    if split_by not in SPLIT_MODES:
        raise ValueError(f"Mode split tidak dikenal: {split_by}")
    if split_by == "diagnostic-sample":
        labels = [sample["label"] for sample in samples]
        return (
            stratified_split(labels),
            SPLIT_VERSION,
            None,
            "Stratified random split is by sample, not by signer/session. Same signer, same capture window and one condition cause leakage; these metrics are pipeline diagnostics only.",
        )

    field = "signerId" if split_by == "signer" else "sessionId"
    groups = sample_groups(samples, field)
    if split_by == "signer" and len(set(groups)) < 3:
        raise ValueError(
            "Split berdasarkan signer membutuhkan minimal 3 signer independen; "
            "gunakan data tambahan sebelum evaluasi representatif"
        )
    indices = group_split(groups, seed=SEED)
    warning = (
        f"Split by {field}. Groups never span splits; report per-group coverage. "
        "If groups have few signers/sessions, metrics remain preliminary, not a generalization claim."
    )
    return indices, f"group-{field}-v1", field, warning


def run_training(
    dataset_path: Path,
    artifacts_dir: Path,
    report_path: Path,
    *,
    allow_experimental_training: bool,
    overwrite: bool,
    split_by: str = "diagnostic-sample",
) -> dict[str, Any]:
    if not allow_experimental_training:
        raise PermissionError(
            "Training ditolak. Untuk eksperimen lokal saja, berikan "
            "--allow-experimental-training sesuai otorisasi pemilik."
        )
    if not dataset_path.is_file():
        raise FileNotFoundError("Dataset pilot lokal tidak ditemukan")
    if not dataset_path.resolve().is_relative_to(ROOT.resolve()):
        raise ValueError("Dataset harus berada di dalam folder ml/ proyek ini")
    if artifacts_dir.resolve() != DEFAULT_ARTIFACTS.resolve():
        raise ValueError("Artefak pilot hanya boleh ditulis ke ml/experiments/pilot-01/artifacts/")
    if report_path.resolve() != DEFAULT_REPORT.resolve():
        raise ValueError("Laporan pilot hanya boleh ditulis ke ml/reports/pilot-01-diagnostic.json")
    if not overwrite and (artifacts_dir.exists() or report_path.exists()):
        raise FileExistsError("Artefak/laporan sudah ada; gunakan --overwrite setelah memeriksa isinya")

    dataset_bytes = dataset_path.read_bytes()
    try:
        data = json.loads(dataset_bytes)
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise ValueError("JSON dataset tidak dapat dibaca") from error
    errors = validate_dataset(data)
    if errors:
        raise ValueError("Dataset tidak lolos validasi: " + "; ".join(errors[:8]))
    if data.get("trainingAllowed") is not False:
        raise ValueError("Eksperimen ini mengharapkan sumber tetap trainingAllowed=false")

    labels = sorted({sample["label"] for sample in data["samples"]})
    label_to_index = {label: index for index, label in enumerate(labels)}
    sample_labels = [sample["label"] for sample in data["samples"]]
    (train_indices, validation_indices, test_indices), split_method, split_field, split_warning = (
        split_dataset(data["samples"], split_by)
    )

    import keras
    import numpy as np
    import tensorflow as tf

    tf.keras.utils.set_random_seed(SEED)
    try:
        tf.config.experimental.enable_op_determinism()
    except (AttributeError, RuntimeError):
        pass

    features = np.asarray([sample["features"] for sample in data["samples"]], dtype=np.float32)
    targets = np.asarray([label_to_index[label] for label in sample_labels], dtype=np.int32)
    if not np.isfinite(features).all():
        raise ValueError("Fitur berisi nilai non-finite")

    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(131,), name="features"),
            tf.keras.layers.Dense(128, activation="relu", name="hidden_1"),
            tf.keras.layers.Dense(64, activation="relu", name="hidden_2"),
            tf.keras.layers.Dense(len(labels), activation="softmax", name="candidate_class_probabilities"),
        ],
        name="isyaratku_pilot_01_diagnostic",
    )
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    history = model.fit(
        features[train_indices],
        targets[train_indices],
        validation_data=(features[validation_indices], targets[validation_indices]),
        epochs=100,
        batch_size=16,
        shuffle=True,
        verbose=0,
        callbacks=[
            tf.keras.callbacks.EarlyStopping(
                monitor="val_loss", patience=12, restore_best_weights=True
            )
        ],
    )

    probabilities = np.asarray(model(features[test_indices], training=False).numpy())
    predicted = np.argmax(probabilities, axis=1).astype(int).tolist()
    test_actual = targets[test_indices].astype(int).tolist()
    metrics = calculate_metrics(test_actual, predicted, len(labels))
    metrics["classLabels"] = labels
    for item in metrics["perClass"]:
        item["label"] = labels[item["classIndex"]]
    counts = Counter(sample_labels)
    split_counts = {
        split_name: dict(sorted(Counter(sample_labels[index] for index in indices).items()))
        for split_name, indices in (
            ("train", train_indices),
            ("validation", validation_indices),
            ("testDiagnostic", test_indices),
        )
    }

    if artifacts_dir.exists():
        shutil.rmtree(artifacts_dir)
    artifacts_dir.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    keras_path = artifacts_dir / "pilot-model.h5"
    model.save(keras_path)
    tfjs_version, converter, import_workaround = load_tfjs_converter()
    tfjs_files = export_tfjs(keras_path, artifacts_dir / "tfjs", converter)
    tfjs_files.insert(0, {"file": "model.json", "bytes": (artifacts_dir / "tfjs" / "model.json").stat().st_size})

    report = {
        "reportVersion": "1.0-pilot-diagnostic",
        "purpose": "local experimental training and pipeline diagnostics only",
        "notForProduction": True,
        "notRepresentativeEvaluation": True,
        "trainingOverride": {
            "explicitCliFlagRequired": "--allow-experimental-training",
            "sourceTrainingAllowedRemainsFalse": True,
            "ownerAuthorizedLocalExperiment": True,
        },
        "dataset": {
            "path": str(dataset_path.resolve().relative_to(ROOT.resolve())).replace("\\", "/"),
            "sha256": hashlib.sha256(dataset_bytes).hexdigest(),
            "sampleCount": len(sample_labels),
            "signerCount": len({sample["signerId"] for sample in data["samples"]}),
            "conditionCounts": {
                key: dict(sorted(Counter(sample["conditions"][key] for sample in data["samples"]).items()))
                for key in ("light", "distance", "background")
            },
            "labelStatus": "needs_owner_content",
            "sourceTrainingAllowed": False,
        },
        "classes": labels,
        "classCounts": dict(sorted(counts.items())),
        "split": {
            "method": split_method,
            "groupField": split_field,
            "seed": SEED,
            "fractionsTarget": {
                "train": TRAIN_FRACTION,
                "validation": VALIDATION_FRACTION,
                "testDiagnostic": TEST_FRACTION,
            },
            "countsBySplit": {name: len(indices) for name, indices in (("train", train_indices), ("validation", validation_indices), ("testDiagnostic", test_indices))},
            "classCountsBySplit": split_counts,
            "groupsBySplit": (
                {
                    name: sorted(
                        {
                            data["samples"][index][split_field]
                            for index in indices
                            if split_field is not None
                        }
                    )
                    for name, indices in (
                        ("train", train_indices),
                        ("validation", validation_indices),
                        ("testDiagnostic", test_indices),
                    )
                }
                if split_field is not None
                else None
            ),
            "warning": split_warning,
        },
        "metrics": metrics,
        "training": {
            "architecture": [131, 128, 64, len(labels)],
            "activations": ["relu", "relu", "softmax"],
            "optimizer": "Adam",
            "learningRate": 0.001,
            "batchSize": 16,
            "maximumEpochs": 100,
            "epochsRun": len(history.history.get("loss", [])),
            "seed": SEED,
            "python": platform.python_version(),
            "tensorflow": tf.__version__,
            "keras": keras.__version__,
        },
        "export": {
            "format": "TensorFlow.js LayersModel",
            "tensorflowjs": tfjs_version,
            "importWorkaround": import_workaround,
            "files": tfjs_files,
            "browserParity": "not verified in this experiment",
            "artifactDirectory": str(artifacts_dir.resolve().relative_to(ROOT.resolve())).replace("\\", "/"),
        },
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "warnings": [
            "One signer only; no cross-signer evaluation or generalization claim.",
            "All samples are from one approximately 82-minute capture window and one condition combination (terang/dekat/polos).",
            "Candidate labels and dynamic flags have not been owner/community reviewed.",
            "Netral samples are arbitrary non-BISINDO poses and may not represent deployment conditions.",
            "Per-sample random split can place highly related samples in train, validation and testDiagnostic.",
            "No translator integration; this export is not a functioning product model.",
        ],
    }
    meta = {
        "modelVersion": "pilot-01-diagnostic-2026-12-28",
        "purpose": "local experimental pipeline diagnostic only",
        "notForProduction": True,
        "trainingAllowed": False,
        "experimentalOverrideUsed": "--allow-experimental-training",
        "inputDim": 131,
        "outputDim": len(labels),
        "outputLabels": labels,
        "datasetSha256": report["dataset"]["sha256"],
        "signerCount": 1,
        "condition": "terang/dekat/polos only",
        "browserParity": "not verified",
        "translatorIntegration": False,
    }
    (artifacts_dir / "meta.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="Latih model pilot lokal untuk diagnostik pipeline saja")
    parser.add_argument("--dataset", type=Path, default=DEFAULT_DATASET)
    parser.add_argument("--artifacts", type=Path, default=DEFAULT_ARTIFACTS)
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT)
    parser.add_argument(
        "--allow-experimental-training",
        action="store_true",
        help="Otorisasi pemilik untuk eksperimen lokal saat trainingAllowed=false; bukan izin produksi.",
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Timpa hanya folder artefak/laporan eksperimen yang ditentukan; dataset tidak disentuh.",
    )
    parser.add_argument(
        "--split-by",
        choices=SPLIT_MODES,
        default="diagnostic-sample",
        help="Metode split: diagnostic-sample (default pilot), signer, atau session (leakage-safe).",
    )
    args = parser.parse_args()
    try:
        report = run_training(
            args.dataset,
            args.artifacts,
            args.report,
            allow_experimental_training=args.allow_experimental_training,
            overwrite=args.overwrite,
            split_by=args.split_by,
        )
    except (FileExistsError, FileNotFoundError, PermissionError, ValueError, RuntimeError) as error:
        print(f"Training pilot dihentikan: {error}", file=sys.stderr)
        return 2
    print(
        "Eksperimen selesai (diagnostik saja): "
        f"{report['dataset']['sampleCount']} sampel, "
        f"testDiagnostic top-1={report['metrics']['top1']:.4f}; "
        f"artefak={report['export']['artifactDirectory']}"
    )
    print("PERINGATAN: metrik bocor/tidak representatif; bukan akurasi generalisasi atau produk.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
