
from sklearn.linear_model import LinearRegression

# Input feature: day number
X = [[1], [2], [3], [4], [5]]

# Target: stock price
y = [100, 105, 110, 115, 120]

# Create the model
model = LinearRegression()

# Train the model
model.fit(X, y)

# Predict price for day 6
prediction = model.predict([[6]])

print("Slope:", model.coef_[0])
print("Intercept:", model.intercept_)
print("Predicted price:", prediction[0])

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Predictions on training data
train_predictions = model.predict(X)

mae = mean_absolute_error(y, train_predictions)
mse = mean_squared_error(y, train_predictions)
r2 = r2_score(y, train_predictions)

print("MAE:", mae)
print("MSE:", mse)
print("R2 Score:", r2)
