# import numpy as np

# calculate = np.array([100,200,300])

# result = calculate * 10

# print(result)

# import numpy as np

# prices = np.array([100, 200, 300, 400, 500])

# print("Average:", np.mean(prices))
# print("Maximum:", np.max(prices))
# print("Minimum:", np.min(prices))
# print("Total:", np.sum(prices))
# print("Standard Deviation:", np.std(prices))

import numpy as np

# stock_data = np.array([
#     [100, 110, 120],
#     [200, 210, 220]
# ])

# print(stock_data)
# print(stock_data.ndim)
# print(stock_data.shape)
# print(stock_data.size)

closing_prices = np.array([1200, 1250, 1180, 1300, 1350, 1280])

print(np.mean(closing_prices))
print(np.median(closing_prices))
print(np.min(closing_prices))
print(np.max(closing_prices))
print(np.std(closing_prices))