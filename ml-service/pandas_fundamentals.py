# import pandas as pd

# stock_prices = pd.Series([1450, 3200, 1500, 1800])

# print(stock_prices)

# import pandas as pd
# stock_prices = pd.Series(
#     [1450, 3200, 1500],
#     index=["RELIANCE", "TCS", "INFY"]
# )

# print(stock_prices)
# print(stock_prices["TCS"])

# import pandas as pd

# stock_data = {
#     "symbol": ["RELIANCE", "TCS", "INFY", "HDFCBANK"],
#     "company": [
#         "Reliance Industries",
#         "Tata Consultancy Services",
#         "Infosys",
#         "HDFC Bank"
#     ],
#     "price": [1450, 3200, 1500, 1800],
#     "quantity": [5, 3, 10, 8]
# }

# df = pd.DataFrame(stock_data)

# print(df)

# stock_data is a Python dictionary.
# Each dictionary key becomes a column name.
# Each list contains the values for that column.
# pd.DataFrame() converts the dictionary into a table.
# df is our DataFrame variable.

# print(df.head())
# print(df.tail())

# print(df.shape)
# print(df.columns)
# print(df.dtypes)

# print(df.info())
# print(df.describe())

import pandas as pd
import numpy as np

data = {
    "date": pd.date_range(start="2026-01-01", periods=10),
    "symbol": ["TCS"] * 10,
    "open": [3400, 3420, 3410, 3450, 3470, 3460, 3500, 3520, 3510, 3550],
    "high": [3450, 3460, 3450, 3490, 3500, 3510, 3540, 3560, 3550, 3590],
    "low": [3380, 3400, 3390, 3420, 3440, 3430, 3470, 3490, 3480, 3520],
    "close": [3420, 3440, 3400, 3470, 3460, 3500, 3520, 3510, 3550, 3580],
    "volume": [120000, 135000, 110000, 140000, 125000, 150000, 145000, 160000, 155000, 170000]
}

df = pd.DataFrame(data)

print(df)

import matplotlib.pyplot as plt

plt.figure(figsize=(10, 5))

plt.plot(df["date"], df["close"], marker="o")

plt.title("TCS Closing Price Trend")
plt.xlabel("Date")
plt.ylabel("Closing Price")

plt.xticks(rotation=45)
plt.grid(True)

plt.tight_layout()
plt.show()