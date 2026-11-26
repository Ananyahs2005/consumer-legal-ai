"""
Preprocessing for consumer complaint outcome prediction.

Training-time:
    CFPB complaint CSV -> cleaned DataFrame -> 3-class target

Inference-time:
    Application Complaint -> feature DataFrame

The same preprocessing pipeline is used during training and
prediction so that the saved model remains compatible with
the application.
"""

import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

from app.ml.constants import (
    CATEGORICAL_FEATURE_COLUMNS,
    CFPB_COMPANY_RESPONSE_COL,
    COMPANY_RESPONSE_TO_TARGET,
    DEFAULT_SUBMITTED_VIA,
    DEFAULT_TIMELY_RESPONSE,
    TEXT_FEATURE_COLUMN,
)
from app.models.complaint import Complaint


def load_and_label_cfpb_data(csv_path: str) -> pd.DataFrame:
    """
    Loads the prepared CFPB CSV and creates the 3-class target.
    """

    df = pd.read_csv(csv_path, low_memory=False)

    for col in [
        *CATEGORICAL_FEATURE_COLUMNS,
        TEXT_FEATURE_COLUMN,
        CFPB_COMPANY_RESPONSE_COL,
    ]:
        if col not in df.columns:
            df[col] = None

    df["target"] = df[CFPB_COMPANY_RESPONSE_COL].map(
        COMPANY_RESPONSE_TO_TARGET
    )

    df = df.dropna(
        subset=["target"]
    ).reset_index(drop=True)

    for col in CATEGORICAL_FEATURE_COLUMNS:
        df[col] = (
            df[col]
            .fillna("Unknown")
            .astype(str)
        )

    df[TEXT_FEATURE_COLUMN] = (
        df[TEXT_FEATURE_COLUMN]
        .fillna("")
        .astype(str)
    )

    return df


def build_preprocessing_pipeline() -> ColumnTransformer:
    """
    Improved preprocessing.

    Uses:
    - One-hot encoding for categorical features
    - Word-level TF-IDF with unigrams and bigrams
    - More text features than the previous 500-feature configuration
    """

    return ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                CATEGORICAL_FEATURE_COLUMNS,
            ),
            (
                "narrative",
                TfidfVectorizer(
                    max_features=10000,
                    ngram_range=(1, 2),
                    min_df=2,
                    max_df=0.95,
                    sublinear_tf=True,
                    stop_words="english",
                ),
                TEXT_FEATURE_COLUMN,
            ),
        ],
        remainder="drop",
    )


def build_feature_frame_from_complaint(
    complaint: Complaint,
) -> pd.DataFrame:
    """
    Converts an application complaint into the same feature schema
    used during model training.
    """

    product = (
        complaint.product_or_service
        or complaint.category
        or "Unknown"
    )

    issue = (
        complaint.category
        or "Unknown"
    )

    return pd.DataFrame(
        [
            {
                "product": product,
                "issue": issue,
                "submitted_via": DEFAULT_SUBMITTED_VIA,
                "timely_response": DEFAULT_TIMELY_RESPONSE,
                "consumer_complaint_narrative":
                    complaint.complaint_text or "",
            }
        ]
    )