"""
Machine Learning package.

Trains and serves the Outcome Prediction Agent: a scikit-learn
classifier predicting the probability of a refund, replacement, or
compensation outcome for a complaint, with SHAP-based explainability.

Trained on the CFPB (Consumer Financial Protection Bureau) Consumer
Complaint Database — see datasets/ML_DATASET_SOURCES.md for full
provenance, schema mapping, and the honest limitations of adapting a
US financial-complaints dataset to this project's domain.
"""
