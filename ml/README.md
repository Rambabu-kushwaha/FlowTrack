# FlowTrack ML Model Training

This directory contains scripts to train the anomaly detection models on the Kaggle electricity theft detection dataset.

## Quick Start

### Option 1: Automated Training (Recommended)

Run the PowerShell script:

```powershell
cd ml
.\train.ps1
```

This script will:
1. Set up a Python virtual environment
2. Install all dependencies
3. Download the dataset from Kaggle (if credentials are configured)
4. Train both models (Isolation Forest + LSTM Autoencoder)
5. Save models to `models/saved/`

### Option 2: Manual Training

If you prefer manual control:

1. **Setup Environment**
   ```powershell
   cd ml
   python -m venv venv
   .\venv\Scripts\Activate
   pip install -r requirements.txt
   ```

2. **Download Dataset**
   
   **Option A: Using Kaggle API**
   ```powershell
   # Install Kaggle
   pip install kaggle
   
   # Configure Kaggle credentials (one-time setup)
   # 1. Go to https://www.kaggle.com/settings
   # 2. Click "Create New API Token"
   # 3. Save kaggle.json to: C:\Users\<YourUsername>\.kaggle\kaggle.json
   
   # Download dataset
   kaggle datasets download -d sreen28g10/electricity-theft-detection -p data/raw --unzip
   ```
   
   **Option B: Manual Download**
   ```
   1. Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection
   2. Click "Download"
   3. Extract CSV files to: ml/data/raw/
   ```

3. **Train Models**
   ```powershell
   python scripts/train_models.py
   ```

## Dataset Information

**Source:** [Kaggle - Electricity Theft Detection Dataset](https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection)

**Description:** This dataset contains electricity consumption patterns with labeled anomalies for theft detection.

## Models Trained

### 1. Isolation Forest
- **Purpose:** Detects anomalies based on isolation in feature space
- **Algorithm:** Unsupervised ensemble method
- **Output:** Anomaly scores and predictions

### 2. LSTM Autoencoder
- **Purpose:** Detects temporal anomalies in consumption sequences
- **Architecture:** Encoder-Decoder with LSTM layers
- **Output:** Reconstruction errors for anomaly detection

### 3. StandardScaler
- **Purpose:** Feature normalization
- **Applied:** To all input features before model inference

## Output

After training, the following files will be created in `models/saved/`:

- `isolation_forest.joblib` - Trained Isolation Forest model
- `lstm_model.h5` - Trained LSTM Autoencoder (Keras format)
- `scaler.joblib` - Fitted StandardScaler

## Using Trained Models

The FlowTrack backend automatically loads these models from `ml/models/saved/` on startup.

To use newly trained models:
1. Train models using this script
2. Restart the backend server
3. The new models will be loaded automatically

## Training Configuration

You can modify training parameters in `scripts/train_models.py`:

- **Isolation Forest:**
  - `contamination`: Expected proportion of anomalies (default: 0.1)
  - `n_estimators`: Number of trees (default: 100)

- **LSTM Autoencoder:**
  - `sequence_length`: Time steps per sequence (default: 24)
  - `epochs`: Training epochs (default: 50)
  - `batch_size`: Batch size (default: 32)

## Troubleshooting

### Kaggle API Issues
- Ensure `kaggle.json` is in `C:\Users\<YourUsername>\.kaggle\`
- File permissions: Read/Write for user only

### Memory Issues
- Reduce `batch_size` in `train_models.py`
- Reduce `sequence_length` for LSTM
- Use smaller subset of data for testing

### TensorFlow Warnings
- oneDNN and CUDA warnings are informational and can be ignored
- Models will train successfully on CPU

## Next Steps

After training:
1. Models are saved in `models/saved/`
2. Backend loads them automatically
3. Upload electricity consumption data via the web interface
4. Run analysis to detect anomalies using your trained models

## Support

For issues or questions:
- Check the console output for error messages
- Ensure Python 3.8+ is installed
- Verify all dependencies are installed correctly
