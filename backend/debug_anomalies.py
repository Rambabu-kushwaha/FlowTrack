"""
Debug script to check why anomalies are not being detected
Run this from the backend directory: python debug_anomalies.py <path_to_your_csv>
"""

import sys
import pandas as pd
import numpy as np
import joblib
import tensorflow as tf
from pathlib import Path

def debug_anomaly_detection(filepath):
    """Debug anomaly detection process"""
    
    print(f"\n{'='*60}")
    print(f"ANOMALY DETECTION DEBUG")
    print(f"{'='*60}\n")
    
    # 1. Load and inspect data
    print("1. LOADING DATA...")
    df = pd.read_csv(filepath)
    print(f"   ✅ Loaded {len(df)} records")
    print(f"   📊 Columns: {df.columns.tolist()}")
    print(f"   🔍 First few rows:\n{df.head()}\n")
    
    # 2. Find consumption column
    print("2. IDENTIFYING CONSUMPTION COLUMN...")
    consumption_cols = [col for col in df.columns 
                       if any(term in col.lower() for term in ['consumption', 'usage', 'kwh', 'energy'])]
    
    if not consumption_cols:
        consumption_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    
    if consumption_cols:
        main_col = consumption_cols[0]
        print(f"   ✅ Using column: '{main_col}'")
        consumption_data = df[main_col]
    else:
        print(f"   ❌ ERROR: No consumption column found!")
        return
    
    # 3. Basic statistics
    print("\n3. DATA STATISTICS...")
    print(f"   Mean: {consumption_data.mean():.4f}")
    print(f"   Std:  {consumption_data.std():.4f}")
    print(f"   Min:  {consumption_data.min():.4f}")
    print(f"   Max:  {consumption_data.max():.4f}")
    print(f"   Median: {consumption_data.median():.4f}")
    
    # Calculate Z-scores
    z_scores = np.abs((consumption_data - consumption_data.mean()) / consumption_data.std())
    potential_anomalies = len(z_scores[z_scores > 2])
    print(f"   🎯 Potential anomalies (Z-score > 2): {potential_anomalies}")
    
    # 4. Load models
    print("\n4. LOADING ML MODELS...")
    model_path = Path("../ml/models/saved")
    
    try:
        # Load Isolation Forest
        if_model = joblib.load(model_path / "isolation_forest.joblib")
        print(f"   ✅ Isolation Forest loaded")
        
        # Load LSTM
        lstm_model = tf.keras.models.load_model(model_path / "lstm_model.h5")
        print(f"   ✅ LSTM model loaded")
        
        # Load Scaler
        scaler = joblib.load(model_path / "scaler.joblib")
        print(f"   ✅ Scaler loaded")
        
    except Exception as e:
        print(f"   ❌ ERROR loading models: {e}")
        return
    
    # 5. Prepare features
    print("\n5. PREPARING FEATURES...")
    data = df.copy()
    data['consumption'] = consumption_data
    
    # Create rolling features
    data['rolling_mean'] = data['consumption'].rolling(window=24, min_periods=1).mean()
    data['rolling_std'] = data['consumption'].rolling(window=24, min_periods=1).std()
    data['rolling_std'] = data['rolling_std'].fillna(data['consumption'].std())
    
    # Create time features (dummy)
    data['hour_of_day'] = 0
    data['day_of_week'] = 0
    data['month'] = 0
    
    feature_cols = ['consumption', 'rolling_mean', 'rolling_std', 'hour_of_day', 'day_of_week', 'month']
    X = data[feature_cols].values
    
    print(f"   ✅ Features shape: {X.shape}")
    
    # 6. Scale features
    print("\n6. SCALING FEATURES...")
    try:
        X_scaled = scaler.transform(X)
        print(f"   ✅ Scaled shape: {X_scaled.shape}")
    except Exception as e:
        print(f"   ⚠️  Scaler error: {e}")
        print(f"   Using StandardScaler fit on current data...")
        from sklearn.preprocessing import StandardScaler
        temp_scaler = StandardScaler()
        X_scaled = temp_scaler.fit_transform(X)
    
    # 7. Get Isolation Forest predictions
    print("\n7. ISOLATION FOREST PREDICTIONS...")
    try:
        if_predictions = if_model.predict(X_scaled)
        if_scores = if_model.score_samples(X_scaled)
        if_scores_normalized = (if_scores - if_scores.min()) / (if_scores.max() - if_scores.min())
        if_scores_normalized = 1 - if_scores_normalized  # Invert so higher = more anomalous
        
        print(f"   ✅ IF Anomaly scores:")
        print(f"      Min:  {if_scores_normalized.min():.4f}")
        print(f"      Max:  {if_scores_normalized.max():.4f}")
        print(f"      Mean: {if_scores_normalized.mean():.4f}")
        print(f"      Std:  {if_scores_normalized.std():.4f}")
        print(f"      Scores > 0.6: {len(if_scores_normalized[if_scores_normalized > 0.6])}")
        print(f"      Scores > 0.5: {len(if_scores_normalized[if_scores_normalized > 0.5])}")
        print(f"      Scores > 0.4: {len(if_scores_normalized[if_scores_normalized > 0.4])}")
        
    except Exception as e:
        print(f"   ❌ ERROR: {e}")
        if_scores_normalized = np.zeros(len(X_scaled))
    
    # 8. Get LSTM predictions
    print("\n8. LSTM AUTOENCODER PREDICTIONS...")
    try:
        sequence_length = 24
        sequences = []
        for i in range(len(X_scaled) - sequence_length + 1):
            sequences.append(X_scaled[i:i + sequence_length])
        
        if len(sequences) > 0:
            sequences = np.array(sequences)
            predictions = lstm_model.predict(sequences, verbose=0)
            errors = np.mean(np.abs(sequences - predictions), axis=(1, 2))
            
            # Pad and normalize
            lstm_scores = np.zeros(len(X_scaled))
            lstm_scores[sequence_length-1:] = errors
            if errors.max() > 0:
                lstm_scores = lstm_scores / (errors.max() + 1e-8)
            
            print(f"   ✅ LSTM Reconstruction errors:")
            print(f"      Min:  {lstm_scores.min():.4f}")
            print(f"      Max:  {lstm_scores.max():.4f}")
            print(f"      Mean: {lstm_scores.mean():.4f}")
            print(f"      Std:  {lstm_scores.std():.4f}")
            print(f"      Scores > 0.6: {len(lstm_scores[lstm_scores > 0.6])}")
            print(f"      Scores > 0.5: {len(lstm_scores[lstm_scores > 0.5])}")
            print(f"      Scores > 0.4: {len(lstm_scores[lstm_scores > 0.4])}")
        else:
            print(f"   ⚠️  Not enough data for sequences")
            lstm_scores = np.zeros(len(X_scaled))
            
    except Exception as e:
        print(f"   ❌ ERROR: {e}")
        lstm_scores = np.zeros(len(X_scaled))
    
    # 9. Ensemble predictions
    print("\n9. ENSEMBLE PREDICTIONS (40% IF + 60% LSTM)...")
    ensemble_scores = 0.4 * if_scores_normalized + 0.6 * lstm_scores
    
    print(f"   📊 Ensemble scores:")
    print(f"      Min:  {ensemble_scores.min():.4f}")
    print(f"      Max:  {ensemble_scores.max():.4f}")
    print(f"      Mean: {ensemble_scores.mean():.4f}")
    print(f"      Std:  {ensemble_scores.std():.4f}")
    
    # 10. Apply threshold
    print("\n10. APPLYING THRESHOLD (default = 0.6)...")
    threshold = 0.6
    anomalies_detected = len(ensemble_scores[ensemble_scores >= threshold])
    print(f"   🎯 Anomalies at threshold {threshold}: {anomalies_detected} ({anomalies_detected/len(ensemble_scores)*100:.2f}%)")
    
    # Try different thresholds
    print(f"\n   📊 Different thresholds:")
    for t in [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]:
        count = len(ensemble_scores[ensemble_scores >= t])
        pct = count/len(ensemble_scores)*100
        print(f"      Threshold {t}: {count:4d} anomalies ({pct:5.2f}%)")
    
    # 11. Recommendations
    print(f"\n{'='*60}")
    print("11. RECOMMENDATIONS:")
    print(f"{'='*60}")
    
    if anomalies_detected == 0:
        print("\n❌ NO ANOMALIES DETECTED WITH CURRENT THRESHOLD (0.6)")
        print("\n💡 SOLUTIONS:")
        print("   1. Lower the ANOMALY_THRESHOLD in config.py")
        
        # Find optimal threshold
        for t in [0.5, 0.4, 0.3, 0.2]:
            count = len(ensemble_scores[ensemble_scores >= t])
            if count > 0:
                print(f"      → Try ANOMALY_THRESHOLD = {t} ({count} anomalies)")
                break
        
        print("\n   2. Check if your data needs normalization")
        print("      → Data might be too uniform/normal")
        
        print("\n   3. Retrain models on your specific dataset")
        print("      → Current models might not fit your data distribution")
        
    else:
        print(f"\n✅ DETECTED {anomalies_detected} ANOMALIES!")
        print(f"   System is working correctly.")
    
    # 12. Show top anomalies
    print(f"\n{'='*60}")
    print("12. TOP 10 ANOMALIES (by ensemble score):")
    print(f"{'='*60}")
    
    data['anomaly_score'] = ensemble_scores
    top_anomalies = data.nlargest(10, 'anomaly_score')[['consumption', 'rolling_mean', 'anomaly_score']]
    print(top_anomalies.to_string(index=False))
    
    print(f"\n{'='*60}\n")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("\n❌ Usage: python debug_anomalies.py <path_to_your_csv>")
        print("\nExample:")
        print("   python debug_anomalies.py ../ml/data/sample_data.csv")
        print("   python debug_anomalies.py ./uploads/user_1/data.csv")
        sys.exit(1)
    
    filepath = sys.argv[1]
    if not Path(filepath).exists():
        print(f"\n❌ ERROR: File not found: {filepath}")
        sys.exit(1)
    
    debug_anomaly_detection(filepath)
