
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    precision_score,
    recall_score,
    f1_score
)

# Actual stock movement
# 1 = UP, 0 = DOWN
actual = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0]

# Model predictions
predicted = [1, 1, 1, 1, 0, 1, 0, 0, 0, 0]

accuracy = accuracy_score(actual, predicted)
precision = precision_score(actual, predicted)
recall = recall_score(actual, predicted)
f1 = f1_score(actual, predicted)

matrix = confusion_matrix(actual, predicted)

print("Confusion Matrix:")
print(matrix)

print("Accuracy:", round(accuracy * 100, 2), "%")
print("Precision:", round(precision * 100, 2), "%")
print("Recall:", round(recall * 100, 2), "%")
print("F1 Score:", round(f1 * 100, 2), "%")
