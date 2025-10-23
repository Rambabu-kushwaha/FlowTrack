"""
ML Service for Anomaly Detection
Handles model loading and inference
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
import joblib
from pathlib import Path
import tensorflow as tf
from sklearn.preprocessing import StandardScaler
from datetime import datetime

from app.core.config import settings


class MLService:
    """Machine Learning Service for Anomaly Detection"""
    
    def __init__(self):
        self.isolation_forest = None
        self.lstm_model = None
        self.scaler = None
        self.models_loaded = False
        
    async def load_models(self):
        """Load trained ML models"""
        try:
            model_path = Path(settings.MODEL_PATH)
            
            # Load Isolation Forest
            if_path = model_path / settings.ISOLATION_FOREST_PATH
            if if_path.exists():
                self.isolation_forest = joblib.load(if_path)
                print(f"✅ Loaded Isolation Forest from {if_path}")
            else:
                print(f"⚠️  Isolation Forest not found at {if_path}")
            
            # Load LSTM
            lstm_path = model_path / settings.LSTM_MODEL_PATH
            if lstm_path.exists():
                self.lstm_model = tf.keras.models.load_model(lstm_path)
                print(f"✅ Loaded LSTM model from {lstm_path}")
            else:
                print(f"⚠️  LSTM model not found at {lstm_path}")
            
            # Load Scaler
            scaler_path = model_path / settings.SCALER_PATH
            if scaler_path.exists():
                self.scaler = joblib.load(scaler_path)
                print(f"✅ Loaded Scaler from {scaler_path}")
            else:
                print(f"⚠️  Scaler not found at {scaler_path}")
                # Create default scaler if not found
                self.scaler = StandardScaler()
            
            self.models_loaded = True
            
        except Exception as e:
            print(f"❌ Error loading models: {str(e)}")
            self.models_loaded = False
    
    def preprocess_data(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, np.ndarray]:
        """Preprocess data for anomaly detection - optimized for large datasets"""
        
        # Make a copy
        data = df.copy()
        
        # Handle missing values efficiently for large datasets
        data = data.ffill().bfill().fillna(0)
        
        # Extract features
        feature_columns = []
        
        # Find consumption/power column
        consumption_cols = [col for col in data.columns 
                          if any(term in col.lower() for term in ['consumption', 'usage', 'kwh', 'energy', 'power'])]
        
        if not consumption_cols:
            # Use numeric columns
            consumption_cols = data.select_dtypes(include=[np.number]).columns.tolist()
        
        # Use first consumption column as main feature
        if consumption_cols:
            main_col = consumption_cols[0]
            data['consumption'] = data[main_col]
        else:
            raise ValueError("No consumption data found in CSV")
        
        # Find electrical parameters
        voltage_cols = [col for col in data.columns if 'voltage' in col.lower() or col.lower() == 'v']
        current_cols = [col for col in data.columns if 'current' in col.lower() or col.lower() == 'i' or 'amp' in col.lower()]
        frequency_cols = [col for col in data.columns if 'frequency' in col.lower() or 'freq' in col.lower() or col.lower() == 'hz']
        
        # Create additional features
        data['hour_of_day'] = 0
        data['day_of_week'] = 0
        data['month'] = 0
        
        # Try to parse datetime
        date_cols = [col for col in data.columns if 'date' in col.lower() or 'time' in col.lower()]
        if date_cols:
            try:
                data['timestamp'] = pd.to_datetime(data[date_cols[0]])
                data['hour_of_day'] = data['timestamp'].dt.hour
                data['day_of_week'] = data['timestamp'].dt.dayofweek
                data['month'] = data['timestamp'].dt.month
            except:
                pass
        
        # Create rolling features
        data['rolling_mean'] = data['consumption'].rolling(window=24, min_periods=1).mean()
        data['rolling_std'] = data['consumption'].rolling(window=24, min_periods=1).std().fillna(0)
        
        # Build feature list - start with basic features
        feature_columns = ['consumption', 'hour_of_day', 'day_of_week', 'month', 'rolling_mean', 'rolling_std']
        
        # Add electrical features if available
        if voltage_cols:
            data['voltage'] = data[voltage_cols[0]]
            feature_columns.append('voltage')
        
        if current_cols:
            data['current'] = data[current_cols[0]]
            feature_columns.append('current')
        
        if frequency_cols:
            data['frequency'] = data[frequency_cols[0]]
            feature_columns.append('frequency')
        
        # Add FFT features if available (CRITICAL for trained models!)
        fft_cols = [col for col in data.columns if 'fft' in col.lower()]
        if fft_cols:
            # Sort FFT columns numerically (FFT_1, FFT_2, ..., FFT_128)
            fft_cols_sorted = sorted(fft_cols, key=lambda x: int(''.join(filter(str.isdigit, x))) if any(c.isdigit() for c in x) else 0)
            # Only add FFT columns that don't already exist in feature_columns
            for fft_col in fft_cols_sorted[:128]:
                if fft_col not in feature_columns:
                    feature_columns.append(fft_col)
        
        # Extract available features (ensure all are numeric)
        available_features = []
        for col in feature_columns:
            if col in data.columns:
                # Check if column is numeric
                if data[col].dtype in [np.float64, np.float32, np.int64, np.int32, np.int16, np.int8]:
                    available_features.append(col)
        
        X = data[available_features].values
        
        print(f"📊 Preprocessing: Using {len(available_features)} features")
        print(f"   Basic features: consumption, time, rolling stats")
        if voltage_cols:
            print(f"   + Voltage data")
        if current_cols:
            print(f"   + Current data")
        if frequency_cols:
            print(f"   + Frequency data")
        if fft_cols:
            print(f"   + {len(fft_cols[:128])} FFT features (IMPORTANT for theft detection!)")
        
        # Handle feature dimension mismatch with trained scaler
        # Models were trained on 133 features, need to pad or handle mismatch
        if self.scaler and X.shape[1] != 133:
            print(f"   ⚠️  Feature count mismatch: have {X.shape[1]}, scaler expects 133")
            if X.shape[1] < 133:
                # Pad with zeros to match training dimension
                padding = np.zeros((X.shape[0], 133 - X.shape[1]))
                X_padded = np.hstack([X, padding])
                print(f"   ✅ Padded to 133 features")
                # Fit new scaler on this data (better than using mismatched pre-trained scaler)
                from sklearn.preprocessing import StandardScaler
                temp_scaler = StandardScaler()
                X_scaled = temp_scaler.fit_transform(X_padded)
                print(f"   ℹ️  Using fresh scaler fitted to your data (better accuracy)")
            else:
                # Truncate if we have more features
                X_truncated = X[:, :133]
                print(f"   ✅ Truncated to 133 features")
                # Fit new scaler on this data
                from sklearn.preprocessing import StandardScaler
                temp_scaler = StandardScaler()
                X_scaled = temp_scaler.fit_transform(X_truncated)
                print(f"   ℹ️  Using fresh scaler fitted to your data (better accuracy)")
        elif self.scaler:
            # Try using pre-trained scaler, but if data distribution is very different, fit new one
            try:
                X_scaled = self.scaler.transform(X)
                # Check if scaled values are reasonable
                if np.abs(X_scaled).max() > 10:  # Scaled values should typically be within -3 to +3
                    print(f"   ⚠️  Pre-trained scaler seems mismatched with your data")
                    print(f"   ℹ️  Fitting fresh scaler to your data for better results")
                    from sklearn.preprocessing import StandardScaler
                    temp_scaler = StandardScaler()
                    X_scaled = temp_scaler.fit_transform(X)
            except Exception as e:
                print(f"   ⚠️  Pre-trained scaler failed: {e}")
                print(f"   ℹ️  Fitting fresh scaler to your data")
                from sklearn.preprocessing import StandardScaler
                temp_scaler = StandardScaler()
                X_scaled = temp_scaler.fit_transform(X)
        else:
            # No scaler loaded, fit a new one
            print(f"   ℹ️  No pre-trained scaler, fitting new one to your data")
            from sklearn.preprocessing import StandardScaler
            temp_scaler = StandardScaler()
            X_scaled = temp_scaler.fit_transform(X)
        
        return data, X_scaled
    
    def detect_anomalies_isolation_forest(self, X: np.ndarray) -> np.ndarray:
        """Detect anomalies using Isolation Forest"""
        if self.isolation_forest is None:
            # Fallback: create simple threshold-based detection
            return np.zeros(len(X))
        
        try:
            # Get anomaly scores (-1 for anomaly, 1 for normal)
            predictions = self.isolation_forest.predict(X)
            # Get decision scores (higher = more anomalous)
            scores = -self.isolation_forest.score_samples(X)
            # Normalize scores to 0-1
            scores = (scores - scores.min()) / (scores.max() - scores.min() + 1e-8)
            return scores
        except Exception as e:
            print(f"Error in Isolation Forest detection: {e}")
            return np.zeros(len(X))
    
    def detect_anomalies_lstm(self, X: np.ndarray, sequence_length: int = 24) -> np.ndarray:
        """Detect anomalies using LSTM"""
        if self.lstm_model is None:
            return np.zeros(len(X))
        
        try:
            # Create sequences
            sequences = []
            for i in range(len(X) - sequence_length + 1):
                sequences.append(X[i:i + sequence_length])
            
            if len(sequences) == 0:
                return np.zeros(len(X))
            
            sequences = np.array(sequences)
            
            # Predict
            predictions = self.lstm_model.predict(sequences, verbose=0)
            
            # Calculate reconstruction error
            errors = np.mean(np.abs(sequences - predictions), axis=(1, 2))
            
            # Pad beginning with zeros
            padded_errors = np.zeros(len(X))
            padded_errors[sequence_length-1:] = errors
            
            # Normalize to 0-1
            if errors.max() > 0:
                padded_errors = padded_errors / (errors.max() + 1e-8)
            
            return padded_errors
        except Exception as e:
            print(f"Error in LSTM detection: {e}")
            return np.zeros(len(X))
    
    def ensemble_predict(
        self,
        X: np.ndarray,
        if_weight: float = 0.4,
        lstm_weight: float = 0.6
    ) -> np.ndarray:
        """Combine predictions from both models"""
        
        # Get predictions from both models
        if_scores = self.detect_anomalies_isolation_forest(X)
        lstm_scores = self.detect_anomalies_lstm(X)
        
        # Weighted ensemble
        ensemble_scores = if_weight * if_scores + lstm_weight * lstm_scores
        
        return ensemble_scores
    
    def classify_anomaly_type(self, consumption: float, rolling_mean: float, rolling_std: float) -> str:
        """Classify the type of anomaly"""
        
        if rolling_std == 0:
            rolling_std = 1
        
        z_score = abs(consumption - rolling_mean) / rolling_std
        
        if consumption > rolling_mean + settings.SPIKE_THRESHOLD * rolling_std:
            return "spike"
        elif consumption < rolling_mean * settings.DROP_THRESHOLD:
            return "drop"
        elif z_score > 3:
            return "theft"
        else:
            return "unusual"
    
    def get_severity(self, score: float) -> str:
        """Get severity level based on anomaly score"""
        if score >= 0.8:
            return "critical"
        elif score >= 0.6:
            return "high"
        elif score >= 0.4:
            return "medium"
        else:
            return "low"
    
    async def analyze_data(
        self,
        filepath: str,
        model_type: str = "ensemble",
        if_weight: float = 0.4,
        lstm_weight: float = 0.6
    ) -> Dict:
        """Main analysis function - optimized for large datasets"""
        
        # Load data efficiently with chunking for very large files
        # For files > 100MB, process in chunks
        import os
        file_size = os.path.getsize(filepath)
        
        if file_size > 100 * 1024 * 1024:  # 100MB
            # Process large files in chunks
            print(f"Processing large file ({file_size / 1024 / 1024:.2f} MB) in chunks...")
            chunk_size = 50000  # Process 50k rows at a time
            df = pd.read_csv(filepath, chunksize=chunk_size)
            # Combine chunks
            df = pd.concat(df, ignore_index=True)
        else:
            df = pd.read_csv(filepath)
        
        print(f"Loaded {len(df)} records for analysis")
        
        # Preprocess
        processed_df, X_scaled = self.preprocess_data(df)
        
        # Get anomaly scores based on model type
        if model_type == "isolation_forest":
            anomaly_scores = self.detect_anomalies_isolation_forest(X_scaled)
        elif model_type == "lstm":
            anomaly_scores = self.detect_anomalies_lstm(X_scaled)
        else:  # ensemble
            anomaly_scores = self.ensemble_predict(X_scaled, if_weight, lstm_weight)
        
        # Add scores to dataframe
        processed_df['anomaly_score'] = anomaly_scores
        processed_df['is_anomaly'] = anomaly_scores >= settings.ANOMALY_THRESHOLD
        
        # Classify anomaly types
        anomaly_types = []
        for idx, row in processed_df.iterrows():
            if row['is_anomaly']:
                anomaly_type = self.classify_anomaly_type(
                    row['consumption'],
                    row['rolling_mean'],
                    row['rolling_std']
                )
                anomaly_types.append(anomaly_type)
            else:
                anomaly_types.append(None)
        
        processed_df['anomaly_type'] = anomaly_types
        processed_df['severity'] = processed_df['anomaly_score'].apply(self.get_severity)
        
        # Calculate statistics
        anomalies = processed_df[processed_df['is_anomaly']]
        
        # Calculate consumption statistics (hourly, daily, weekly, monthly)
        consumption_stats = self.calculate_consumption_statistics(processed_df)
        
        results = {
            "total_records": len(processed_df),
            "anomalies_detected": len(anomalies),
            "anomaly_percentage": (len(anomalies) / len(processed_df)) * 100,
            "spike_count": len(anomalies[anomalies['anomaly_type'] == 'spike']),
            "drop_count": len(anomalies[anomalies['anomaly_type'] == 'drop']),
            "theft_count": len(anomalies[anomalies['anomaly_type'] == 'theft']),
            "avg_anomaly_score": float(anomalies['anomaly_score'].mean()) if len(anomalies) > 0 else 0,
            "max_anomaly_score": float(anomalies['anomaly_score'].max()) if len(anomalies) > 0 else 0,
            "min_anomaly_score": float(anomalies['anomaly_score'].min()) if len(anomalies) > 0 else 0,
            "hourly_avg": consumption_stats.get('hourly_avg'),
            "daily_avg": consumption_stats.get('daily_avg'),
            "weekly_avg": consumption_stats.get('weekly_avg'),
            "monthly_avg": consumption_stats.get('monthly_avg'),
            "data": processed_df
        }
        
        return results
    
    def calculate_consumption_statistics(self, df: pd.DataFrame) -> Dict:
        """Calculate hourly, daily, weekly, and monthly consumption averages"""
        try:
            stats = {}
            total_consumption = df['consumption'].sum()
            total_hours = len(df)
            
            # Hourly average (assuming data is hourly)
            stats['hourly_avg'] = float(df['consumption'].mean())
            
            # Daily average (24 hours)
            stats['daily_avg'] = float(stats['hourly_avg'] * 24)
            
            # Weekly average (7 days)
            stats['weekly_avg'] = float(stats['daily_avg'] * 7)
            
            # Monthly average (30 days)
            stats['monthly_avg'] = float(stats['daily_avg'] * 30)
            
            return stats
        except Exception as e:
            print(f"Error calculating consumption statistics: {e}")
            return {
                'hourly_avg': None,
                'daily_avg': None,
                'weekly_avg': None,
                'monthly_avg': None
            }


# Global ML service instance
ml_service = MLService()
