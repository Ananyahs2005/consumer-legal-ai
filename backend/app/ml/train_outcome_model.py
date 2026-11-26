"""
3-Class Consumer Complaint Outcome Prediction

Classes:
    1. no_relief_or_other
    2. non_monetary_relief
    3. monetary_relief

Uses:
    - Word TF-IDF
    - Character TF-IDF
    - One-hot categorical features
    - Linear SVM
    - Class balancing
    - Stratified train/test split

The test set remains untouched until final evaluation.
"""

from pathlib import Path
import json

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.svm import LinearSVC

from app.ml.preprocessing import load_and_label_cfpb_data
from app.ml.constants import (
    CATEGORICAL_FEATURE_COLUMNS,
    TEXT_FEATURE_COLUMN,
)


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_FILE = (
    BASE_DIR
    / "data"
    / "ml_training"
    / "cfpb_complaints.csv"
)

MODEL_DIR = (
    BASE_DIR
    / "data"
    / "ml_models"
)

MODEL_FILE = MODEL_DIR / "outcome_model.joblib"
METRICS_FILE = MODEL_DIR / "outcome_model_metrics.json"
CONFUSION_FILE = MODEL_DIR / "confusion_matrix.csv"


# ============================================================
# MAIN
# ============================================================

def main():

    print("=" * 80)
    print("IMPROVED 3-CLASS CONSUMER COMPLAINT OUTCOME MODEL")
    print("=" * 80)

    # --------------------------------------------------------
    # LOAD DATA
    # --------------------------------------------------------

    print("\nLoading dataset:")
    print(DATA_FILE)

    df = load_and_label_cfpb_data(str(DATA_FILE))

    print(f"\nLoaded {len(df)} labeled complaints.")

    # --------------------------------------------------------
    # CLASS DISTRIBUTION
    # --------------------------------------------------------

    print("\n" + "-" * 80)
    print("CLASS DISTRIBUTION")
    print("-" * 80)

    class_counts = df["target"].value_counts()

    print(class_counts)

    print("\nClass percentages:")

    for cls, count in class_counts.items():
        percentage = count / len(df) * 100
        print(f"{cls}: {percentage:.2f}%")

    # --------------------------------------------------------
    # FEATURES AND TARGET
    # --------------------------------------------------------

    feature_columns = [
        *CATEGORICAL_FEATURE_COLUMNS,
        TEXT_FEATURE_COLUMN,
    ]

    X = df[feature_columns].copy()
    y = df["target"].copy()

    # --------------------------------------------------------
    # TRAIN / TEST SPLIT
    # --------------------------------------------------------

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y,
    )

    print("\n" + "-" * 80)
    print("DATA SPLIT")
    print("-" * 80)

    print(f"Training samples: {len(X_train)}")
    print(f"Testing samples : {len(X_test)}")

    # --------------------------------------------------------
    # PREPROCESSING
    # --------------------------------------------------------

    print("\n" + "-" * 80)
    print("FEATURE ENGINEERING")
    print("-" * 80)

    preprocessing = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                CATEGORICAL_FEATURE_COLUMNS,
            ),

            # Word-level features
            (
                "word_tfidf",
                TfidfVectorizer(
                    max_features=30000,
                    ngram_range=(1, 2),
                    min_df=2,
                    max_df=0.98,
                    sublinear_tf=True,
                    strip_accents="unicode",
                    stop_words="english",
                ),
                TEXT_FEATURE_COLUMN,
            ),

            # Character-level features
            (
                "char_tfidf",
                TfidfVectorizer(
                    analyzer="char",
                    max_features=20000,
                    ngram_range=(3, 5),
                    min_df=2,
                    sublinear_tf=True,
                ),
                TEXT_FEATURE_COLUMN,
            ),
        ],
        remainder="drop",
    )

    # --------------------------------------------------------
    # MODEL
    # --------------------------------------------------------

    print("\n" + "-" * 80)
    print("MODEL CONFIGURATION")
    print("-" * 80)

    print("Algorithm       : Linear Support Vector Classifier")
    print("Word TF-IDF     : 30,000 features")
    print("Word N-grams    : Unigrams + Bigrams")
    print("Character TF-IDF: 20,000 features")
    print("Character N-grams: 3-5")
    print("Class weighting : Balanced")
    print("C parameter     : 1.0")

    model = Pipeline(
        steps=[
            (
                "features",
                preprocessing,
            ),
            (
                "classifier",
                LinearSVC(
                    C=1.0,
                    class_weight="balanced",
                    max_iter=10000,
                    random_state=42,
                ),
            ),
        ]
    )

    # --------------------------------------------------------
    # TRAIN
    # --------------------------------------------------------

    print("\nTraining model...")

    model.fit(X_train, y_train)

    print("Training completed successfully.")

    # --------------------------------------------------------
    # PREDICTION
    # --------------------------------------------------------

    print("\n" + "-" * 80)
    print("MODEL EVALUATION")
    print("-" * 80)

    y_pred = model.predict(X_test)

    # --------------------------------------------------------
    # METRICS
    # --------------------------------------------------------

    accuracy = accuracy_score(
        y_test,
        y_pred,
    )

    balanced_accuracy = balanced_accuracy_score(
        y_test,
        y_pred,
    )

    macro_precision = precision_score(
        y_test,
        y_pred,
        average="macro",
        zero_division=0,
    )

    macro_recall = recall_score(
        y_test,
        y_pred,
        average="macro",
        zero_division=0,
    )

    macro_f1 = f1_score(
        y_test,
        y_pred,
        average="macro",
        zero_division=0,
    )

    weighted_f1 = f1_score(
        y_test,
        y_pred,
        average="weighted",
        zero_division=0,
    )

    print("\nOverall Performance")

    print(
        f"Accuracy           : "
        f"{accuracy:.4f} ({accuracy * 100:.2f}%)"
    )

    print(
        f"Balanced Accuracy  : "
        f"{balanced_accuracy:.4f} "
        f"({balanced_accuracy * 100:.2f}%)"
    )

    print(
        f"Macro Precision    : "
        f"{macro_precision:.4f}"
    )

    print(
        f"Macro Recall       : "
        f"{macro_recall:.4f}"
    )

    print(
        f"Macro F1           : "
        f"{macro_f1:.4f}"
    )

    print(
        f"Weighted F1        : "
        f"{weighted_f1:.4f}"
    )

    # --------------------------------------------------------
    # CLASSIFICATION REPORT
    # --------------------------------------------------------

    report = classification_report(
        y_test,
        y_pred,
        zero_division=0,
    )

    print("\nClassification Report:")
    print(report)

    # --------------------------------------------------------
    # CONFUSION MATRIX
    # --------------------------------------------------------

    labels = [
        "no_relief_or_other",
        "non_monetary_relief",
        "monetary_relief",
    ]

    cm = confusion_matrix(
        y_test,
        y_pred,
        labels=labels,
    )

    cm_df = pd.DataFrame(
        cm,
        index=[
            "Actual: no_relief_or_other",
            "Actual: non_monetary_relief",
            "Actual: monetary_relief",
        ],
        columns=[
            "Predicted: no_relief_or_other",
            "Predicted: non_monetary_relief",
            "Predicted: monetary_relief",
        ],
    )

    print("\nConfusion Matrix:")
    print(cm_df)

    # --------------------------------------------------------
    # SAVE MODEL
    # --------------------------------------------------------

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    joblib.dump(
        model,
        MODEL_FILE,
    )

    # --------------------------------------------------------
    # SAVE METRICS
    # --------------------------------------------------------

    metrics = {
        "model_type": "3-class LinearSVC",
        "classes": labels,
        "training_samples": int(len(X_train)),
        "testing_samples": int(len(X_test)),
        "accuracy": float(accuracy),
        "balanced_accuracy": float(balanced_accuracy),
        "macro_precision": float(macro_precision),
        "macro_recall": float(macro_recall),
        "macro_f1": float(macro_f1),
        "weighted_f1": float(weighted_f1),
        "class_distribution": {
            str(k): int(v)
            for k, v in class_counts.items()
        },
    }

    with open(
        METRICS_FILE,
        "w",
        encoding="utf-8",
    ) as f:
        json.dump(
            metrics,
            f,
            indent=4,
        )

    # --------------------------------------------------------
    # SAVE CONFUSION MATRIX
    # --------------------------------------------------------

    cm_df.to_csv(
        CONFUSION_FILE
    )

    # --------------------------------------------------------
    # FINAL OUTPUT
    # --------------------------------------------------------

    print("\n" + "=" * 80)
    print("3-CLASS MODEL TRAINING COMPLETED")
    print("=" * 80)

    print(
        f"\nAccuracy          : "
        f"{accuracy * 100:.2f}%"
    )

    print(
        f"Balanced Accuracy : "
        f"{balanced_accuracy * 100:.2f}%"
    )

    print(
        f"Macro F1          : "
        f"{macro_f1:.4f}"
    )

    print("\nModel saved to:")
    print(MODEL_FILE)

    print("\nMetrics saved to:")
    print(METRICS_FILE)

    print("\nConfusion matrix saved to:")
    print(CONFUSION_FILE)


if __name__ == "__main__":
    main()