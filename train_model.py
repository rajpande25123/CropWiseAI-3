import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
import pickle

# 1. Define crop parameter ranges for dataset generation
# Parameters: N, P, K, Temperature, Humidity, pH, Rainfall
crops = {
    'rice': {'N': [60, 95], 'P': [35, 60], 'K': [35, 45], 'temperature': [20, 27], 'humidity': [80, 85], 'ph': [5.0, 7.5], 'rainfall': [150, 300]},
    'wheat': {'N': [100, 120], 'P': [40, 60], 'K': [40, 60], 'temperature': [10, 25], 'humidity': [50, 70], 'ph': [6.0, 7.5], 'rainfall': [50, 100]},
    'cotton': {'N': [100, 130], 'P': [30, 50], 'K': [30, 50], 'temperature': [21, 30], 'humidity': [50, 80], 'ph': [5.8, 8.0], 'rainfall': [60, 110]},
    'maize': {'N': [80, 120], 'P': [40, 60], 'K': [40, 60], 'temperature': [18, 27], 'humidity': [50, 70], 'ph': [5.5, 7.5], 'rainfall': [60, 100]},
    'sugarcane': {'N': [110, 150], 'P': [50, 80], 'K': [50, 80], 'temperature': [20, 35], 'humidity': [60, 85], 'ph': [6.5, 7.5], 'rainfall': [150, 250]}
}

print("Generating synthetic agricultural dataset...")
data = []
# Generate 400 samples per crop (Total 2000 samples)
for _ in range(400):
    for crop, ranges in crops.items():
        row = {
            'N': np.random.uniform(ranges['N'][0], ranges['N'][1]),
            'P': np.random.uniform(ranges['P'][0], ranges['P'][1]),
            'K': np.random.uniform(ranges['K'][0], ranges['K'][1]),
            'temperature': np.random.uniform(ranges['temperature'][0], ranges['temperature'][1]),
            'humidity': np.random.uniform(ranges['humidity'][0], ranges['humidity'][1]),
            'ph': np.random.uniform(ranges['ph'][0], ranges['ph'][1]),
            'rainfall': np.random.uniform(ranges['rainfall'][0], ranges['rainfall'][1]),
            'label': crop
        }
        data.append(row)

# Create DataFrame and save as CSV
df = pd.DataFrame(data)
df.to_csv('crop_dataset.csv', index=False)
print("Dataset successfully saved as 'crop_dataset.csv' (2000 rows)")

# 2. Train the Gaussian Naive Bayes Model
print("\nTraining the Gaussian Naive Bayes Pipeline...")
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['label']

# Basic Train-Test Split (80% Train, 20% Test)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Building a robust pipeline with StandardScaler
# Using feature_names_in_ directly by giving the pipeline a DataFrame,
# meaning we can later predict by feeding a numpy array safely.
pipeline = make_pipeline(StandardScaler(), GaussianNB())
pipeline.fit(X_train, y_train)

# Calculate model accuracy
accuracy = pipeline.score(X_test, y_test)
print(f"Model validation accuracy: {accuracy * 100:.2f}%")

# 3. Export the trained model to standard file
with open('model.pkl', 'wb') as f:
    pickle.dump(pipeline, f)
print("\nExported trained pipeline as 'model.pkl'. Your web app is ready to use it!")
