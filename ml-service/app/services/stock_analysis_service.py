
import numpy as np
import pandas as pd


def analyse_stock(
    symbol: str,
    prices: list[float],
    sma_window: int
) -> dict:

    # Validate the number of prices.
    if len(prices) < 3:
        raise ValueError(
            "At least three prices are required"
        )

    # Validate that all prices are positive and finite.
    if not all(
        np.isfinite(price) and price > 0
        for price in prices
    ):
        raise ValueError(
            "All prices must be positive finite numbers"
        )

    # Convert prices into a Pandas Series.
    price_series = pd.Series(
        prices,
        dtype="float64"
    )

    # Calculate daily percentage returns.
    daily_returns = (
        price_series.pct_change().dropna() * 100
    )

    # Calculate the latest daily return.
    latest_daily_return = daily_returns.iloc[-1]

    # Calculate overall percentage return.
    overall_return = (
        (price_series.iloc[-1] - price_series.iloc[0])
        / price_series.iloc[0]
    ) * 100

    # Calculate Simple Moving Average.
    moving_average = price_series.rolling(
        window=sma_window
    ).mean()

    latest_sma = moving_average.iloc[-1]

    # Calculate standard deviation of daily returns.
    volatility = np.std(
        daily_returns,
        ddof=1
    )

    return {
        "symbol": symbol.upper(),
        "latest_price": round(
            float(price_series.iloc[-1]), 2
        ),
        "first_price": round(
            float(price_series.iloc[0]), 2
        ),
        "average_price": round(
            float(price_series.mean()), 2
        ),
        "highest_price": round(
            float(price_series.max()), 2
        ),
        "lowest_price": round(
            float(price_series.min()), 2
        ),
        "daily_return": round(
            float(latest_daily_return), 2
        ),
        "overall_return": round(
            float(overall_return), 2
        ),
        "volatility": round(
            float(volatility), 2
        ),
        "sma_window": sma_window,
        "latest_sma": (
            round(float(latest_sma), 2)
            if not pd.isna(latest_sma)
            else None
        )
    }
