
from sklearn.tree import DecisionTreeClassifier

# Features:
# [daily_return, volume_in_thousands]

X = [
    [2.0, 150],
    [1.5, 130],
    [1.0, 120],
    [-1.0, 80],
    [-2.0, 70],
    [-1.5, 90],
    [2.5, 180],
    [-0.5, 60],
]

# Labels:
# 1 = UP
# 0 = DOWN

y = [1, 1, 1, 0, 0, 0, 1, 0]

# Create Decision Tree
model = DecisionTreeClassifier(
    max_depth=3,
    random_state=42
)

# Train model
model.fit(X, y)

# New stock data
# [daily_return, volume_in_thousands]
new_stock = [[1.8, 160]]

# Predict
prediction = model.predict(new_stock)

if prediction[0] == 1:
    print("Predicted movement: UP")
else:
    print("Predicted movement: DOWN")
