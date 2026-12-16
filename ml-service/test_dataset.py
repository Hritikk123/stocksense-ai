
from app.services.prediction_dataset_service import (
    prepare_prediction_dataset
)

historical_data = [
    {
        "date": f"2026-12-{day:02d}",
        "open": 100 + day,
        "high": 105 + day,
        "low": 98 + day,
        "close": 102 + day,
        "volume": 1000000 + (day * 10000),
    }
    for day in range(1, 16)
]

result = prepare_prediction_dataset(historical_data)

print("Total training records:", result["total_records"])
print("Features:", result["feature_columns"])
print("Target:", result["target_column"])

print("\nFirst prepared record:")
print(result["records"][0])
