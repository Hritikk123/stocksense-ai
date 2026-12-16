from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from app.services.prediction_dataset_service import FEATURE_COLUMNS


MODEL_DIR = Path(__file__).resolve().parents[2] / "models"


def predict_next_stock_price(symbol: str, historical_data: list[dict]):
    normalized_symbol = symbol.strip().upper()

    if len(historical_data) < 6:
        raise ValueError("At least 6 historical records are required.")

    model_path = MODEL_DIR / f"{normalized_symbol}_linear_regression.joblib"

    if not model_path.exists():
        raise FileNotFoundError(
            f"No trained model found for {normalized_symbol}. Train the model first."
        )

    df = pd.DataFrame(historical_data)

    required_columns = ["date", "close", "volume"]

    missing_columns = [
        column for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {', '.join(missing_columns)}"
        )

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["close"] = pd.to_numeric(df["close"], errors="coerce")
    df["volume"] = pd.to_numeric(df["volume"], errors="coerce")

    df = df.dropna(subset=required_columns)
    df = df.sort_values("date").drop_duplicates(subset=["date"])

    if len(df) < 6:
        raise ValueError("Not enough valid historical records.")

    if (
        not np.isfinite(df["close"]).all()
        or not np.isfinite(df["volume"]).all()
        or (df["close"] <= 0).any()
        or (df["volume"] < 0).any()
    ):
        raise ValueError("Historical prices or volumes contain invalid values.")

    df["daily_return"] = df["close"].pct_change() * 100
    df["sma_5"] = df["close"].rolling(window=5).mean()
    df["volume_change"] = df["volume"].pct_change() * 100

    latest = df.iloc[-1]

    features = {
        "close": latest["close"],
        "daily_return": latest["daily_return"],
        "sma_5": latest["sma_5"],
        "volume": latest["volume"],
        "volume_change": latest["volume_change"],
    }

    feature_df = pd.DataFrame([features], columns=FEATURE_COLUMNS)

    if feature_df.isna().any().any() or not np.isfinite(
        feature_df.to_numpy(dtype=float)
    ).all():
        raise ValueError("Unable to calculate valid prediction features.")

    # Only load model files created by this application.
    model = joblib.load(model_path)

    predicted_price = float(model.predict(feature_df)[0])
    latest_price = float(latest["close"])

    if not np.isfinite(predicted_price) or predicted_price <= 0:
        raise ValueError("The model returned an invalid predicted price.")

    predicted_change = predicted_price - latest_price
    predicted_change_percent = (
        predicted_change / latest_price
    ) * 100

    return {
        "symbol": normalized_symbol,
        "model_name": "Linear Regression",
        "latest_price": round(latest_price, 2),
        "predicted_next_close": round(predicted_price, 2),
        "predicted_change": round(predicted_change, 2),
        "predicted_change_percent": round(
            predicted_change_percent, 2
        ),
        "latest_data_date": latest["date"].strftime("%Y-%m-%d"),
        "model_path": str(model_path),
    }