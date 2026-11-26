"""
Local ML training dataset loader.

This script originally downloaded complaint records live from the
CFPB's public Consumer Complaint Database search API. That API now
rejects the request this script sends with `400 Client Error: Bad
Request` (the CFPB has changed its search API since this script was
written), so it no longer works as a live download.

Instead, this script loads a CFPB-schema CSV **you provide locally**,
normalizes its columns, and writes it to the exact same output
location the rest of the ML pipeline already expects
(`data/ml_training/cfpb_complaints.csv`) — `train_outcome_model.py`
and `app/ml/preprocessing.py` are completely unchanged; they don't
know or care whether this file came from a live API call or a local
CSV.

Where to get a CSV:
    Download the official CFPB bulk export ("Download the data" as
    CSV) from
    https://www.consumerfinance.gov/data-research/consumer-complaints/
    (no account or API key needed), or a mirror of the same public
    dataset (e.g. Kaggle's "Consumer Complaint Database"). Save it as:

        backend/datasets/consumer_complaints.csv

    See datasets/ML_DATASET_SOURCES.md for full provenance details.

Run with:
    python -m app.ml.fetch_dataset
    python -m app.ml.fetch_dataset --input /path/to/other.csv
    python -m app.ml.fetch_dataset --limit 5000
"""

import argparse
import sys
from pathlib import Path

import pandas as pd

DATASETS_DIR = Path(__file__).resolve().parents[2] / "datasets"
DEFAULT_INPUT_PATH = DATASETS_DIR / "consumer_complaints.csv"
OUTPUT_PATH = Path(__file__).resolve().parents[2] / "data" / "ml_training" / "cfpb_complaints.csv"

OUTPUT_COLUMNS = [
    "product",
    "issue",
    "company",
    "state",
    "submitted_via",
    "timely_response",
    "consumer_complaint_narrative",
    "company_response",
]

# Defensive mapping: multiple possible source-column names per output
# column, tried in order. Covers both the official CFPB bulk-export
# CSV's real column names and an already-normalized (lowercase,
# snake_case) CSV, in case you've pre-cleaned the file yourself. If
# your CSV uses different headers than any of these, add them here.
_COLUMN_CANDIDATES: dict[str, list[str]] = {
    "product": ["product", "Product"],
    "issue": ["issue", "Issue"],
    "company": ["company", "Company"],
    "state": ["state", "State"],
    "submitted_via": ["submitted_via", "Submitted via"],
    "timely_response": ["timely_response", "Timely response?", "timely"],
    "consumer_complaint_narrative": [
        "consumer_complaint_narrative",
        "Consumer complaint narrative",
        "complaint_what_happened",
    ],
    "company_response": [
        "company_response",
        "Company response to consumer",
        "company_response_to_consumer",
    ],
}


def _find_source_column(df: pd.DataFrame, output_column: str) -> str | None:
    for candidate in _COLUMN_CANDIDATES[output_column]:
        if candidate in df.columns:
            return candidate
    return None


def load(input_path: Path, output_path: Path, limit: int | None = None) -> None:
    """Loads a local CFPB-schema CSV, normalizes its columns, and writes the training CSV."""
    if not input_path.exists():
        print(f"ERROR: no dataset found at {input_path}", file=sys.stderr)
        print("", file=sys.stderr)
        print(
            "Download the CFPB Consumer Complaint Database CSV export from "
            "https://www.consumerfinance.gov/data-research/consumer-complaints/ "
            "(or a mirror of the same public dataset, e.g. Kaggle) and save it as:",
            file=sys.stderr,
        )
        print(f"    {input_path}", file=sys.stderr)
        print("", file=sys.stderr)
        print("See datasets/ML_DATASET_SOURCES.md for details.", file=sys.stderr)
        sys.exit(1)

    print(f"Loading dataset from: {input_path}")
    try:
        df = pd.read_csv(input_path, low_memory=False, nrows=limit)
    except Exception as exc:  # noqa: BLE001 - surface any read error clearly, not a raw traceback
        print(f"ERROR: could not read {input_path}: {exc}", file=sys.stderr)
        sys.exit(1)

    print(f"Loaded {len(df)} rows. Normalizing columns to the training schema...")

    normalized = pd.DataFrame()
    missing_columns = []
    for output_column in OUTPUT_COLUMNS:
        source_column = _find_source_column(df, output_column)
        if source_column is None:
            missing_columns.append(output_column)
            normalized[output_column] = ""
        else:
            normalized[output_column] = df[source_column].fillna("").astype(str)

    if missing_columns:
        print(
            f"WARNING: could not find a source column for: {', '.join(missing_columns)}. "
            "These will be blank in the output, which will hurt (or break) training. "
            "If your CSV uses different header names, add them to _COLUMN_CANDIDATES "
            "at the top of this script.",
            file=sys.stderr,
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    normalized.to_csv(output_path, index=False)

    print(f"\nWrote {len(normalized)} rows to: {output_path}")
    if not missing_columns:
        print("All expected columns were found and mapped.")
    print("Sanity-check a few rows before training - see any WARNING above about column matching.")
    print("Next: python -m app.ml.train_outcome_model")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Normalize a local CFPB-schema CSV export for outcome-model training."
    )
    parser.add_argument(
        "--input",
        type=str,
        default=None,
        help=f"Path to the source CSV (default: {DEFAULT_INPUT_PATH}).",
    )
    parser.add_argument("--limit", type=int, default=None, help="Optional row limit.")
    parser.add_argument("--output", type=str, default=None, help="Output CSV path.")
    args = parser.parse_args()

    load(
        input_path=Path(args.input) if args.input else DEFAULT_INPUT_PATH,
        output_path=Path(args.output) if args.output else OUTPUT_PATH,
        limit=args.limit,
    )
