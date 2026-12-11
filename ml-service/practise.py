# --------lists
# stocks = ["RELIANCE", "TCS", "INFY", "HDFCBANK"]

# stocks.append("ICICIBANK")
# stocks.remove(stocks[0])

# print(stocks)
# print(len(stocks))

# ------tuple
# stocks = ("RELIANCE","NSE","INR")

# print(f"{stocks[0]} is traded on {stocks[1]} in {stocks[2]}")

# ----------dictionary
# stocks = {
#     "symbol": "TCS",
#     "company": "Tata Consultancy Services",
#     "price": 3200.0,
#     "quantity": 5
# }

# stocks.update({"price":3300.0})
# stocks.update({"sector": "IT"})
# print(stocks["company"])
# print(stocks)

# -------------sets
# stocks = {"IT", "Banking", "Energy", "IT", "Banking"}

# print(stocks)
# print(len(stocks))

# ---------------functions
# def stock(invested, currentprice):
#     profit = currentprice - invested

#     return profit

# stock(3000, 10000)

# def stock(stock_symbol, company_name, stock_price):
#     print("Symbol: ", stock_symbol)
#     print("Company: ", company_name)
#     print("Price: ", stock_price)


# stock("RELIANCE", "Reliance Industries Limited", 3200.0)
# stock("TCS", "Tata Consultancy Services", 3300.0)


# def stock(stock_price, quantity):

#     total = stock_price * quantity
#     print(total)

# stock(3200, 5)
# stock(1500, 10)