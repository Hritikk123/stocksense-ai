
import json
from pathlib import Path


MODEL_DIR = Path(__file__).resolve().parents[2] / "models"


def get_stock_model_metrics(symbol: str):
    normalized_symbol = symbol.strip().upper()

    safe_symbol = "".join(
        character for character in normalized_symbol
        if character.isalnum() or character in "._-"
    )

    if not safe_symbol or safe_symbol != normalized_symbol:
        raise ValueError("Invalid stock symbol.")

    metrics_path = (
        MODEL_DIR / f"{safe_symbol}_linear_regression_metrics.json"
    )

    if not metrics_path.exists():
        raise FileNotFoundError(
            f"No trained model metrics found for {safe_symbol}. "
            "Train the model first."
        )

    with open(metrics_path, "r", encoding="utf-8") as file:
        metadata = json.load(file)

    return metadata
