
from pathlib import Path
import json

import joblib
import numpy as np
import pandas as pd

from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from app.services.prediction_dataset_service import (
    FEATURE_COLUMNS,
    TARGET_COLUMN,
)


# Store trained models and metrics inside ml-service/models/
MODEL_DIR = Path(__file__).resolve().parents[2] / "models"


def train_stock_model(dataset_records, symbol):
    """
    Train a Linear Regression model using chronological
    training and testing data.

    Older records are used for training.
    Newer records are used for testing.
    """

    if len(dataset_records) < 20:
        raise ValueError(
            "At least 20 prepared records are required for training."
        )

    df = pd.DataFrame(dataset_records)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    if not np.isfinite(X.to_numpy(dtype=float)).all():
        raise ValueError("Features contain invalid numeric values.")

    if not np.isfinite(y.to_numpy(dtype=float)).all():
        raise ValueError("Target contains invalid numeric values.")

    # Chronological 80/20 split. Do not shuffle stock data.
    split_index = int(len(df) * 0.8)

    X_train = X.iloc[:split_index]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:split_index]
    y_test = y.iloc[split_index:]

    # Scaling and regression are kept together in one pipeline.
    model = Pipeline([
        ("scaler", StandardScaler()),
        ("regression", LinearRegression()),
    ])

    # Train the model using older historical records.
    model.fit(X_train, y_train)

    # Predict closing prices for the unseen test period.
    predictions = model.predict(X_test)

    # Baseline: tomorrow's close equals today's close.
    baseline_predictions = X_test["close"].to_numpy()

    # Evaluate model and baseline.
    model_mae = mean_absolute_error(y_test, predictions)
    model_rmse = float(np.sqrt(mean_squared_error(y_test, predictions)))
    model_r2 = r2_score(y_test, predictions)

    baseline_mae = mean_absolute_error(
        y_test,
        baseline_predictions
    )

    # Create a safe filename from the stock symbol.
    safe_symbol = "".join(
        character for character in symbol.upper()
        if character.isalnum() or character in "._-"
    )

    if not safe_symbol:
        raise ValueError("Invalid stock symbol.")

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    model_path = MODEL_DIR / f"{safe_symbol}_linear_regression.joblib"

    metrics_path = (
        MODEL_DIR / f"{safe_symbol}_linear_regression_metrics.json"
    )

    metrics = {
        "mae": round(float(model_mae), 4),
        "rmse": round(model_rmse, 4),
        "r2_score": round(float(model_r2), 4),
        "baseline_mae": round(float(baseline_mae), 4),
    }

    # Save the complete pipeline, including its scaler.
    joblib.dump(model, model_path)

    # Save training information and evaluation metrics.
    training_metadata = {
        "symbol": safe_symbol,
        "model_name": "Linear Regression",
        "training_records": len(X_train),
        "testing_records": len(X_test),
        "feature_columns": FEATURE_COLUMNS,
        "target_column": TARGET_COLUMN,
        "metrics": metrics,
    }

    with open(metrics_path, "w", encoding="utf-8") as file:
        json.dump(training_metadata, file, indent=4)

    return {
        **training_metadata,
        "model_path": str(model_path),
        "metrics_path": str(metrics_path),
    }
