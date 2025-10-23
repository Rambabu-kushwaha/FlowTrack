"""
Debug script to test anomaly detection on generated test data
"""

import sys
sys.path.append('.')

import asyncio
import pandas as pd
from app.services.ml_service import MLService
from app.core.config import settings

async def debug_detection():
    print("=" * 70)
    print("🔍 Anomaly Detection Debug")
    print("=" * 70)
    
    # Initialize ML service
    ml_service = MLService()
    await ml_service.load_models()
    
    print(f"\n📊 Current Thresholds:")
    print(f"   ANOMALY_THRESHOLD: {settings.ANOMALY_THRESHOLD}")
    print(f"   SPIKE_THRESHOLD: {settings.SPIKE_THRESHOLD}")
    print(f"   DROP_THRESHOLD: {settings.DROP_THRESHOLD}")
    
    # Test file
    test_file = "uploads/test_electricity_small_500.csv"
    
    print(f"\n📁 Loading: {test_file}")
    df = pd.read_csv(test_file)
    print(f"   Rows: {len(df)}")
    print(f"   Columns: {len(df.columns)}")
    print(f"   Columns: {df.columns.tolist()[:10]}...")
    
    # Check for actual anomalies in raw data (based on Fault Indicator)
    if 'Fault Indicator' in df.columns:
        actual_anomalies = len(df[df['Fault Indicator'] > 0])
        print(f"\n✅ Actual anomalies in data (Fault Indicator > 0): {actual_anomalies} ({actual_anomalies/len(df)*100:.1f}%)")
    
    # Preprocess
    print(f"\n🔧 Preprocessing...")
    data, X_scaled = ml_service.preprocess_data(df)
    print(f"   Preprocessed shape: {X_scaled.shape}")
    
    # Detect using Isolation Forest
    print(f"\n🌲 Isolation Forest Detection...")
    if_scores = ml_service.detect_anomalies_isolation_forest(X_scaled)
    if_anomalies = if_scores >= settings.ANOMALY_THRESHOLD
    print(f"   Anomaly scores - Min: {if_scores.min():.4f}, Max: {if_scores.max():.4f}, Mean: {if_scores.mean():.4f}")
    print(f"   Detected: {if_anomalies.sum()} anomalies ({if_anomalies.sum()/len(if_anomalies)*100:.1f}%)")
    
    # Detect using LSTM
    print(f"\n🧠 LSTM Detection...")
    lstm_scores = ml_service.detect_anomalies_lstm(X_scaled)
    lstm_anomalies = lstm_scores >= settings.ANOMALY_THRESHOLD
    print(f"   Anomaly scores - Min: {lstm_scores.min():.4f}, Max: {lstm_scores.max():.4f}, Mean: {lstm_scores.mean():.4f}")
    print(f"   Detected: {lstm_anomalies.sum()} anomalies ({lstm_anomalies.sum()/len(lstm_anomalies)*100:.1f}%)")
    
    # Ensemble
    print(f"\n🎯 Ensemble Detection...")
    ensemble_scores = ml_service.ensemble_predict(X_scaled)
    ensemble_anomalies = ensemble_scores >= settings.ANOMALY_THRESHOLD
    print(f"   Anomaly scores - Min: {ensemble_scores.min():.4f}, Max: {ensemble_scores.max():.4f}, Mean: {ensemble_scores.mean():.4f}")
    print(f"   Detected: {ensemble_anomalies.sum()} anomalies ({ensemble_anomalies.sum()/len(ensemble_anomalies)*100:.1f}%)")
    
    # Show score distribution
    print(f"\n📊 Score Distribution (Ensemble):")
    print(f"   0.0-0.1: {((ensemble_scores >= 0.0) & (ensemble_scores < 0.1)).sum()}")
    print(f"   0.1-0.2: {((ensemble_scores >= 0.1) & (ensemble_scores < 0.2)).sum()}")
    print(f"   0.2-0.3: {((ensemble_scores >= 0.2) & (ensemble_scores < 0.3)).sum()}")
    print(f"   0.3-0.4: {((ensemble_scores >= 0.3) & (ensemble_scores < 0.4)).sum()}")
    print(f"   0.4-0.5: {((ensemble_scores >= 0.4) & (ensemble_scores < 0.5)).sum()}")
    print(f"   0.5-0.6: {((ensemble_scores >= 0.5) & (ensemble_scores < 0.6)).sum()}")
    print(f"   0.6-0.7: {((ensemble_scores >= 0.6) & (ensemble_scores < 0.7)).sum()}")
    print(f"   0.7-0.8: {((ensemble_scores >= 0.7) & (ensemble_scores < 0.8)).sum()}")
    print(f"   0.8-0.9: {((ensemble_scores >= 0.8) & (ensemble_scores < 0.9)).sum()}")
    print(f"   0.9-1.0: {((ensemble_scores >= 0.9) & (ensemble_scores <= 1.0)).sum()}")
    
    # Top 10 highest scores
    print(f"\n🔝 Top 10 Anomaly Scores:")
    top_indices = ensemble_scores.argsort()[-10:][::-1]
    for idx in top_indices:
        score = ensemble_scores[idx]
        row = data.iloc[idx]
        consumption = row.get('consumption', 'N/A')
        timestamp = row.get('Timestamp', row.get('timestamp', 'N/A'))
        fault = row.get('Fault Indicator', 'N/A')
        print(f"   Row {idx}: Score={score:.4f}, Consumption={consumption:.2f}, Fault={fault}, Time={timestamp}")
    
    # Recommendation
    print(f"\n💡 Recommendations:")
    if ensemble_anomalies.sum() == 0:
        print(f"   ⚠️  No anomalies detected!")
        print(f"   → Try lowering ANOMALY_THRESHOLD from {settings.ANOMALY_THRESHOLD} to 0.15 or 0.10")
        print(f"   → Check if features match training data")
    elif ensemble_anomalies.sum() < 20:
        print(f"   ⚠️  Very few anomalies detected")
        print(f"   → Consider lowering ANOMALY_THRESHOLD slightly")
    else:
        print(f"   ✅ Detection looks reasonable!")
        print(f"   → {ensemble_anomalies.sum()} anomalies detected ({ensemble_anomalies.sum()/len(ensemble_anomalies)*100:.1f}%)")
    
    print(f"\n{'='*70}\n")

if __name__ == "__main__":
    asyncio.run(debug_detection())
