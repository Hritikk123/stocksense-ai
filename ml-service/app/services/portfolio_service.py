
def calculate_investment(price: float, quantity: int) -> float:
    return round(price * quantity, 2)


def analyse_portfolio(symbol: str, price: float, quantity: int) -> dict:
    investment_value = calculate_investment(price, quantity)

    return {
        "symbol": symbol.upper(),
        "investment_value": investment_value,
        "quantity": quantity,
        "price": price
    }
