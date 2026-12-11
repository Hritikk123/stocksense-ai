def calculate_investment(price, quantity):
    return price * quantity


def calculate_profit(current_value, investment_value):
    return current_value - investment_value


def calculate_percentage_return(current_value, investment_value):
    if investment_value == 0:
        raise ValueError("Investment value cannot be zero")

    profit = current_value - investment_value

    return (profit / investment_value) * 100