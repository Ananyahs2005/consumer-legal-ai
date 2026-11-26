"""
ML pipeline constants.

Centralizes the CFPB dataset's column names, the target label mapping,
and our application's feature-column expectations, so preprocessing,
training, and prediction all agree on the same schema.
"""

# ---------------- CFPB raw dataset columns we use ----------------
# (Full CFPB schema has ~18 columns; these are the ones relevant to
# outcome prediction. See datasets/ML_DATASET_SOURCES.md.)

CFPB_PRODUCT_COL = "product"
CFPB_ISSUE_COL = "issue"
CFPB_COMPANY_COL = "company"
CFPB_STATE_COL = "state"
CFPB_SUBMITTED_VIA_COL = "submitted_via"
CFPB_TIMELY_RESPONSE_COL = "timely_response"
CFPB_COMPANY_RESPONSE_COL = "company_response"  # source of our target label
CFPB_NARRATIVE_COL = "consumer_complaint_narrative"

# ---------------- Target labels ----------------
# CFPB's `company_response` field distinguishes monetary vs
# non-monetary relief but does NOT separately distinguish "refund" from
# "compensation" within monetary relief - that finer distinction isn't
# present in this public dataset. Both are therefore modeled from the
# same underlying "monetary relief" signal; see
# datasets/ML_DATASET_SOURCES.md for the full explanation of this
# limitation.

TARGET_MONETARY_RELIEF = "monetary_relief"
TARGET_NON_MONETARY_RELIEF = "non_monetary_relief"
TARGET_NO_RELIEF = "no_relief_or_other"

TARGET_CLASSES = [TARGET_MONETARY_RELIEF, TARGET_NON_MONETARY_RELIEF, TARGET_NO_RELIEF]

# Raw CFPB `company_response` values mapped onto our 3 target classes.
COMPANY_RESPONSE_TO_TARGET = {
    "Closed with monetary relief": TARGET_MONETARY_RELIEF,
    "Closed with non-monetary relief": TARGET_NON_MONETARY_RELIEF,
    "Closed with explanation": TARGET_NO_RELIEF,
    "Closed without relief": TARGET_NO_RELIEF,
    "Closed": TARGET_NO_RELIEF,
}

# ---------------- Feature columns the trained pipeline expects ----------------
# These are what preprocessing.build_feature_frame() produces, both from
# raw CFPB rows (training) and from our Complaint records (inference) -
# see preprocessing.build_feature_frame_from_complaint().

CATEGORICAL_FEATURE_COLUMNS = [
    CFPB_PRODUCT_COL,
    CFPB_ISSUE_COL,
    CFPB_SUBMITTED_VIA_COL,
    CFPB_TIMELY_RESPONSE_COL,
]
TEXT_FEATURE_COLUMN = CFPB_NARRATIVE_COL

# Sensible defaults used when mapping our Complaint schema (which lacks
# state/submitted_via/timely_response) onto the CFPB-trained feature
# space at inference time.
DEFAULT_SUBMITTED_VIA = "Web"
DEFAULT_TIMELY_RESPONSE = "Yes"

MODEL_FILENAME = "outcome_model.joblib"
