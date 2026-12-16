
from datetime import date, timedelta
import math

from app.services.prediction_dataset_service import (
    prepare_prediction_dataset,
)

from app.ml.stock_prediction_model import train_stock_model


# Generate 60 synthetic historical records for testing.
historical_data = []

for day in range(60):
    close = 100 + (day * 0.8) + (math.sin(day / 3) * 4)

    historical_data.append({
        "date": (date(2026, 1, 1) + timedelta(days=day)).isoformat(),
        "open": close - 1,
        "high": close + 2,
        "low": close - 2,
        "close": close,
        "volume": 1000000 + (day * 10000),
    })


# Prepare the dataset.
prepared = prepare_prediction_dataset(historical_data)

# Train and evaluate the model.
result = train_stock_model(
    dataset_records=prepared["records"],
    symbol="TEST",
)

print("\nMODEL TRAINING RESULT")
print("---------------------")
print("Symbol:", result["symbol"])
print("Model:", result["model_name"])
print("Training records:", result["training_records"])
print("Testing records:", result["testing_records"])

print("\nEVALUATION METRICS")
print("------------------")

for metric, value in result["metrics"].items():
    print(f"{metric}: {value}")

print("\nSaved model:", result["model_path"])
