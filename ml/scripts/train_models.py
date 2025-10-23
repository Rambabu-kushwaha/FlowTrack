"""
Train ML Models for Anomaly Detection
Uses Electricity Theft Detection Dataset from Kaggle

Download dataset from:
https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection

Place CSV files in: ml/data/raw/
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import joblib
import os
from pathlib import Path


def load_and_preprocess_data(data_path):
    """Load and preprocess the electricity theft dataset"""
    
    print("📂 Loading dataset...")
    
    # Try to find CSV files
    data_files = list(Path(data_path).glob("*.csv"))
    
    if not data_files:
        print("⚠️  No CSV files found. Please download the dataset from Kaggle.")
        print("   Place the CSV file in ml/data/raw/")
        return None, None
    
    # Load first CSV file
    df = pd.read_csv(data_files[0])
    print(f"✅ Loaded {len(df)} records from {data_files[0].name}")
    print(f"   Columns: {df.columns.tolist()}")
    
    # Identify feature columns (exclude labels if present)
    label_cols = [col for col in df.columns if 'flag' in col.lower() or 'label' in col.lower() or 'class' in col.lower()]
    feature_cols = [col for col in df.columns if col not in label_cols and df[col].dtype in [np.float64, np.int64]]
    
    print(f"   Feature columns: {len(feature_cols)}")
    print(f"   Label columns: {label_cols}")
    
    # Extract features and labels
    X = df[feature_cols].values
    
    # Labels (if available)
    y = None
    if label_cols:
        y = df[label_cols[0]].values
    
    # Handle missing values
    X = np.nan_to_num(X, nan=0.0)
    
    print(f"✅ Preprocessed data shape: {X.shape}")
    
    return X, y


def train_isolation_forest(X, contamination=0.1):
    """Train Isolation Forest model"""
    
    print("\n🌲 Training Isolation Forest...")
    
    model = IsolationForest(
        contamination=contamination,
        random_state=42,
        n_estimators=100,
        max_samples='auto',
        n_jobs=-1,
        verbose=1
    )
    
    model.fit(X)
    print("✅ Isolation Forest trained!")
    
    return model


def create_sequences(X, sequence_length=24):
    """Create sequences for LSTM training"""
    
    sequences = []
    for i in range(len(X) - sequence_length + 1):
        sequences.append(X[i:i + sequence_length])
    
    return np.array(sequences)


def build_lstm_autoencoder(input_shape):
    """Build LSTM Autoencoder for anomaly detection"""
    
    print("\n🧠 Building LSTM Autoencoder...")
    
    # Encoder
    inputs = keras.Input(shape=input_shape)
    
    # LSTM Encoder
    encoded = layers.LSTM(64, activation='relu', return_sequences=True)(inputs)
    encoded = layers.Dropout(0.2)(encoded)
    encoded = layers.LSTM(32, activation='relu', return_sequences=False)(encoded)
    
    # Bottleneck
    bottleneck = layers.Dense(16, activation='relu')(encoded)
    bottleneck = layers.Dropout(0.2)(bottleneck)
    
    # Repeat for decoder
    decoded = layers.RepeatVector(input_shape[0])(bottleneck)
    
    # LSTM Decoder
    decoded = layers.LSTM(32, activation='relu', return_sequences=True)(decoded)
    decoded = layers.Dropout(0.2)(decoded)
    decoded = layers.LSTM(64, activation='relu', return_sequences=True)(decoded)
    
    # Output layer
    outputs = layers.TimeDistributed(layers.Dense(input_shape[1]))(decoded)
    
    # Create model
    model = keras.Model(inputs=inputs, outputs=outputs)
    
    model.compile(
        optimizer='adam',
        loss='mse',
        metrics=['mae']
    )
    
    print("✅ LSTM model architecture created")
    print(model.summary())
    
    return model


def train_lstm(X, sequence_length=24, epochs=50, batch_size=32):
    """Train LSTM Autoencoder"""
    
    print("\n🎯 Training LSTM Autoencoder...")
    
    # Create sequences
    print(f"Creating sequences with length {sequence_length}...")
    sequences = create_sequences(X, sequence_length)
    print(f"Created {len(sequences)} sequences")
    
    if len(sequences) == 0:
        print("⚠️  Not enough data for sequence creation. Using simplified model.")
        return None
    
    # Split data
    X_train, X_val = train_test_split(sequences, test_size=0.2, random_state=42)
    
    # Build model
    model = build_lstm_autoencoder(input_shape=(sequence_length, X.shape[1]))
    
    # Callbacks
    early_stopping = keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=10,
        restore_best_weights=True
    )
    
    reduce_lr = keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=0.00001
    )
    
    # Train
    history = model.fit(
        X_train, X_train,
        validation_data=(X_val, X_val),
        epochs=epochs,
        batch_size=batch_size,
        callbacks=[early_stopping, reduce_lr],
        verbose=1
    )
    
    print("✅ LSTM training completed!")
    
    return model


def main():
    """Main training pipeline"""
    
    print("=" * 60)
    print("FlowTrack ML Model Training Pipeline")
    print("=" * 60)
    
    # Paths
    script_dir = Path(__file__).parent
    data_dir = script_dir.parent / "data" / "raw"
    model_dir = script_dir.parent / "models" / "saved"
    
    # Create directories
    model_dir.mkdir(parents=True, exist_ok=True)
    
    # Load data
    X, y = load_and_preprocess_data(data_dir)
    
    if X is None:
        print("\n❌ Training aborted: No data available")
        print("\n📥 Please download the dataset:")
        print("   1. Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection")
        print("   2. Download the CSV file")
        print(f"   3. Place it in: {data_dir}")
        return
    
    # Scale data
    print("\n📊 Scaling features...")
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    print("✅ Features scaled")
    
    # Train Isolation Forest
    isolation_forest = train_isolation_forest(X_scaled, contamination=0.1)
    
    # Save Isolation Forest
    if_path = model_dir / "isolation_forest.joblib"
    joblib.dump(isolation_forest, if_path)
    print(f"💾 Isolation Forest saved to: {if_path}")
    
    # Train LSTM
    lstm_model = train_lstm(X_scaled, sequence_length=24, epochs=50, batch_size=32)
    
    # Save LSTM
    if lstm_model:
        lstm_path = model_dir / "lstm_model.h5"
        lstm_model.save(lstm_path)
        print(f"💾 LSTM model saved to: {lstm_path}")
    
    # Save Scaler
    scaler_path = model_dir / "scaler.joblib"
    joblib.dump(scaler, scaler_path)
    print(f"💾 Scaler saved to: {scaler_path}")
    
    print("\n" + "=" * 60)
    print("✅ Training completed successfully!")
    print("=" * 60)
    print(f"\nModel files saved in: {model_dir}")
    print("You can now use these models with the FlowTrack backend.")


if __name__ == "__main__":
    main()
