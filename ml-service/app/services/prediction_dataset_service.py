
import pandas as pd


FEATURE_COLUMNS = [
    "close",
    "daily_return",
    "sma_5",
    "volume",
    "volume_change",
]

TARGET_COLUMN = "next_close"


def prepare_prediction_dataset(historical_data):
    """
    Convert historical OHLCV records into a dataset
    suitable for next-trading-day closing-price prediction.

    historical_data:
        List of dictionaries containing date, open, high,
        low, close and volume.
    """

    if not historical_data:
        raise ValueError("Historical stock data cannot be empty.")

    df = pd.DataFrame(historical_data)

    required_columns = [
        "date", "open", "high", "low", "close", "volume"
    ]

    missing_columns = [
        column for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    # Convert dates and numeric columns.
    df["date"] = pd.to_datetime(df["date"], errors="coerce")

    numeric_columns = ["open", "high", "low", "close", "volume"]

    for column in numeric_columns:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    # Remove invalid records.
    df = df.dropna(subset=required_columns)

    # Keep only sensible OHLCV records.
    df = df[
        (df[["open", "high", "low", "close"]] > 0).all(axis=1)
        & (df["volume"] >= 0)
        & (df["high"] >= df["low"])
        & (df["high"] >= df[["open", "close"]].max(axis=1))
        & (df["low"] <= df[["open", "close"]].min(axis=1))
    ]

    # Sort oldest to newest and remove duplicate dates.
    df = (
        df.sort_values("date")
        .drop_duplicates(subset=["date"], keep="last")
        .reset_index(drop=True)
    )

    if len(df) < 7:
        raise ValueError(
            "At least 7 valid historical records are required."
        )

    # Feature engineering: calculate information available
    # on or before the current trading day.
    df["daily_return"] = df["close"].pct_change() * 100

    df["sma_5"] = df["close"].rolling(window=5).mean()

    df["volume_change"] = df["volume"].pct_change() * 100

    # Target: the next available trading day's closing price.
    df["next_close"] = df["close"].shift(-1)

    # Remove rows where indicators or target are unavailable.
    dataset = df.dropna(
        subset=FEATURE_COLUMNS + [TARGET_COLUMN]
    ).copy()

    if dataset.empty:
        raise ValueError(
            "Not enough valid records to create a prediction dataset."
        )

    # Return clean records for later model training.
    dataset["date"] = dataset["date"].dt.strftime("%Y-%m-%d")

    return {
        "records": dataset[
            ["date"] + FEATURE_COLUMNS + [TARGET_COLUMN]
        ].to_dict(orient="records"),
        "total_records": len(dataset),
        "feature_columns": FEATURE_COLUMNS,
        "target_column": TARGET_COLUMN,
    }
