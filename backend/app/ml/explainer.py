"""
SHAP explainability.

Wraps `shap.TreeExplainer` to turn a trained RandomForest's prediction
into a human-readable explanation string for `PredictionResult.explanation`.

TreeExplainer needs the raw numeric feature matrix and the tree model
itself, not the full sklearn Pipeline (which bundles preprocessing +
classifier) — so this module pulls the fitted preprocessing step out of
the pipeline to transform the input first, then explains the classifier
on that transformed matrix, then maps feature indices back to
human-readable names via the preprocessor's `get_feature_names_out()`.
"""

import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline

TOP_N_FEATURES = 5


def explain_prediction(pipeline: Pipeline, feature_frame: pd.DataFrame, predicted_class: str) -> str:
    """
    Returns a human-readable explanation of the top features driving the
    prediction for `predicted_class`, for the single row in `feature_frame`.
    """
    import shap

    preprocessor = pipeline.named_steps["preprocessing"]
    classifier = pipeline.named_steps["classifier"]

    transformed = preprocessor.transform(feature_frame)
    # TF-IDF/OneHotEncoder output is typically sparse; SHAP's TreeExplainer
    # needs a dense array.
    if hasattr(transformed, "toarray"):
        transformed = transformed.toarray()

    feature_names = preprocessor.get_feature_names_out()

    explainer = shap.TreeExplainer(classifier)
    raw_shap_values = explainer.shap_values(transformed)

    class_index = list(classifier.classes_).index(predicted_class)
    row_shap_values = _extract_row_shap_values(raw_shap_values, class_index)

    top_indices = np.argsort(np.abs(row_shap_values))[::-1][:TOP_N_FEATURES]

    contributions = []
    for idx in top_indices:
        value = row_shap_values[idx]
        if abs(value) < 1e-6:
            continue
        direction = "increased" if value > 0 else "decreased"
        readable_name = _humanize_feature_name(feature_names[idx])
        contributions.append(f"{readable_name} {direction} the likelihood of this outcome")

    if not contributions:
        return "No individual feature had a strong influence on this prediction."

    return "Key factors: " + "; ".join(contributions) + "."


def _extract_row_shap_values(raw_shap_values, class_index: int) -> np.ndarray:
    """
    Normalizes SHAP's multiclass output shape across library versions:
    older versions return a list of (n_samples, n_features) arrays (one
    per class); newer versions return a single (n_samples, n_features,
    n_classes) array. Either way, returns the (n_features,) vector for
    our single row and the predicted class.
    """
    if isinstance(raw_shap_values, list):
        return np.asarray(raw_shap_values[class_index])[0]

    array = np.asarray(raw_shap_values)
    if array.ndim == 3:
        return array[0, :, class_index]
    return array[0]


def _humanize_feature_name(raw_name: str) -> str:
    """Converts a ColumnTransformer feature name like 'categorical__product_Credit card' into readable text."""
    name = raw_name.split("__", 1)[-1]
    name = name.replace("_", " ")
    return name.strip()
