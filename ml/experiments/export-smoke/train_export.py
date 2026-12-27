"""Uji kelayakan ekspor MLP ke TensorFlow.js.

PENTING:
- Data latih/uji di sini SEPENUHNYA ACAK dan SINTETIS.
- Tiga output hanyalah kelas dummy (bukan huruf, bukan bahasa isyarat).
- Skrip ini tidak mengukur atau melaporkan akurasi bahasa isyarat.
- Artefak hanya untuk smoke test di folder prototype, bukan model produksi.
- Lingkungan teruji: Python 3.11.18, TensorFlow/Keras 2.15.0, tensorflowjs 4.22.0.
  Model disimpan sebagai HDF5 (.h5) karena jalur .keras pada kombinasi ini menghasilkan
  nama bobot yang tidak cocok saat dimuat tf.loadLayersModel.
"""

from __future__ import annotations

import json
import platform
import shutil
import sys
import types
from pathlib import Path
from typing import Callable

import keras
import numpy as np
import tensorflow as tf

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parents[2]
ARTIFACTS = ROOT / "artifacts"
KERAS_DIR = ARTIFACTS / "keras"
KERAS_MODEL = KERAS_DIR / "smoke-model.h5"
TFJS_DIR = ARTIFACTS / "tfjs"
PROTOTYPE_TARGET = REPO_ROOT / "prototype" / "public" / "tfjs-smoke"

SEED = 20261227
FEATURE_DIM = 131
OUTPUT_DIM = 3  # kelas dummy, bukan kelas bahasa isyarat
TRAIN_SAMPLES = 256
GOLDEN_VECTORS = 5
TOLERANCE = 1e-4
MODEL_VERSION = "export-smoke-20261227"


def make_synthetic_split(
    rng: np.random.Generator, sample_count: int
) -> tuple[np.ndarray, np.ndarray]:
    features = rng.uniform(-1.0, 1.0, size=(sample_count, FEATURE_DIM)).astype(np.float32)
    labels = rng.integers(0, OUTPUT_DIM, size=(sample_count,), dtype=np.int32)
    return features, labels


def build_model() -> tf.keras.Model:
    return tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(FEATURE_DIM,), name="features"),
            tf.keras.layers.Dense(64, activation="relu", name="hidden_1"),
            tf.keras.layers.Dense(32, activation="relu", name="hidden_2"),
            tf.keras.layers.Dense(OUTPUT_DIM, activation="softmax", name="dummy_output"),
        ]
    )


def load_tfjs_converter() -> tuple[str, Callable[[list[str]], None], str]:
    """Muat converter TFJS dan kembalikan (versi, fungsi convert, mode import).

    tensorflowjs 4.22.0 mengimpor tensorflow_decision_forests tanpa syarat, padahal
    paket TF-DF tidak mendukung Windows (wheel 1.8.1 berisi inference.so ELF Linux).
    Jalur ekspor Keras MLP tidak memakai TF-DF, jadi di Windows modul kosong didaftarkan
    sebelum import agar converter bisa dimuat. Di Linux/macOS modul asli yang dipakai.
    """
    workaround = "tidak ada"
    if sys.platform == "win32":
        sys.modules.setdefault(
            "tensorflow_decision_forests",
            types.ModuleType("tensorflow_decision_forests"),
        )
        workaround = "stub tensorflow_decision_forests (Windows)"

    import tensorflowjs
    from tensorflowjs.converters import converter

    return tensorflowjs.__version__, converter.convert, workaround


def export_keras_to_tfjs(
    keras_path: Path,
    output_dir: Path,
    convert: Callable[[list[str]], None],
) -> None:
    if output_dir.exists():
        shutil.rmtree(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    convert(
        [
            "--input_format=keras",
            "--output_format=tfjs_layers_model",
            str(keras_path),
            str(output_dir),
        ]
    )


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    KERAS_DIR.mkdir(parents=True, exist_ok=True)
    tfjs_version, convert, import_workaround = load_tfjs_converter()
    tf.keras.utils.set_random_seed(SEED)

    rng = np.random.default_rng(SEED)
    x_train, y_train = make_synthetic_split(rng, TRAIN_SAMPLES)
    x_val, y_val = make_synthetic_split(rng, 64)

    model = build_model()
    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
    )
    history = model.fit(
        x_train,
        y_train,
        validation_data=(x_val, y_val),
        epochs=12,
        batch_size=32,
        verbose=0,
        shuffle=False,
    )
    final_loss = float(history.history["loss"][-1])
    print(f"Data sintetis dilatih. Loss akhir (bukan metrik isyarat): {final_loss:.4f}")

    model.save(KERAS_MODEL)
    export_keras_to_tfjs(KERAS_MODEL, TFJS_DIR, convert)

    rng_golden = np.random.default_rng(SEED + 1)
    golden_inputs = rng_golden.uniform(
        -1.5, 1.5, size=(GOLDEN_VECTORS, FEATURE_DIM)
    ).astype(np.float32)
    python_probabilities = np.asarray(model(golden_inputs, training=False).numpy())

    vectors = []
    for index in range(GOLDEN_VECTORS):
        probabilities = python_probabilities[index].astype(float)
        vectors.append(
            {
                "input": [float(value) for value in golden_inputs[index]],
                "pythonProbabilities": [float(value) for value in probabilities],
                "pythonArgmax": int(np.argmax(probabilities)),
            }
        )

    golden_payload = {
        "purpose": "export-feasibility-smoke-test",
        "notForProduction": True,
        "featureDim": FEATURE_DIM,
        "outputDim": OUTPUT_DIM,
        "outputLabels": [f"sintetis-{index}" for index in range(OUTPUT_DIM)],
        "tolerance": TOLERANCE,
        "vectors": vectors,
    }

    files = {
        path.name: path.stat().st_size
        for path in sorted(TFJS_DIR.iterdir())
        if path.is_file()
    }
    export_bytes = sum(files.values())
    model_info = {
        "modelVersion": MODEL_VERSION,
        "purpose": "export-feasibility-smoke-test",
        "notForProduction": True,
        "trainedOnSyntheticRandomData": True,
        "classesAreDummy": True,
        "outputLabels": golden_payload["outputLabels"],
        "inputDim": FEATURE_DIM,
        "outputDim": OUTPUT_DIM,
        "kerasFormat": "h5",
        "syntheticSeed": SEED,
        "trainingSamples": TRAIN_SAMPLES,
        "goldenVectors": GOLDEN_VECTORS,
        "tolerance": TOLERANCE,
        "exportBytes": export_bytes,
        "files": files,
        "environment": {
            "python": platform.python_version(),
            "tensorflow": tf.__version__,
            "keras": keras.__version__,
            "tensorflowjs": tfjs_version,
            "numpy": np.__version__,
            "tfjsImportWorkaround": import_workaround,
        },
        "validation": "golden vector Python vs TF.js browser",
    }

    (ARTIFACTS / "golden-vector.json").write_text(
        json.dumps(golden_payload, indent=2) + "\n", encoding="utf-8"
    )
    (ARTIFACTS / "model-info.json").write_text(
        json.dumps(model_info, indent=2) + "\n", encoding="utf-8"
    )

    if PROTOTYPE_TARGET.exists():
        shutil.rmtree(PROTOTYPE_TARGET)
    shutil.copytree(TFJS_DIR, PROTOTYPE_TARGET)
    shutil.copy2(ARTIFACTS / "golden-vector.json", PROTOTYPE_TARGET / "golden-vector.json")
    shutil.copy2(ARTIFACTS / "model-info.json", PROTOTYPE_TARGET / "model-info.json")

    print(f"Model TF.js diekspor ke {PROTOTYPE_TARGET}")
    print(f"Ukuran artefak TF.js: {export_bytes} byte ({', '.join(sorted(files))})")
    print(f"Golden vector: {ARTIFACTS / 'golden-vector.json'}")


if __name__ == "__main__":
    main()
