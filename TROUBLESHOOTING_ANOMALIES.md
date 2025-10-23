# Why Anomalies Are Not Being Detected - Troubleshooting Guide

## 🔍 Problem: No Anomalies Showing Up

If you're uploading datasets but not seeing any anomalies detected, here are the most common reasons and solutions:

## 1. ⚠️ ANOMALY_THRESHOLD TOO HIGH (Most Common Issue)

**Problem**: The default threshold is set to **0.6**, which means only anomalies with scores ≥ 0.6 are flagged. Your data might have anomalies with lower scores.

**Solution**: Lower the threshold in `backend/app/core/config.py`

```python
# Current (line 62):
ANOMALY_THRESHOLD: float = 0.6

# Try changing to:
ANOMALY_THRESHOLD: float = 0.4  # or 0.3 for more sensitive detection
```

**Recommended values**:
- **0.3** - Very sensitive (more detections, some false positives)
- **0.4** - Balanced (good starting point)
- **0.5** - Moderate
- **0.6** - Conservative (current default)
- **0.7+** - Very strict (only obvious anomalies)

## 2. 📊 Check Your Data Format

Your CSV should have these characteristics:

**Required**: 
- At least one numeric column with consumption/energy data
- Column name should contain: `consumption`, `usage`, `kwh`, `energy`, or similar
- Or be the first numeric column

**Example CSV format**:
```csv
timestamp,consumption
2024-01-01 00:00,150.5
2024-01-01 01:00,145.2
2024-01-01 02:00,500.8  ← This spike should be detected
```

## 3. 🔧 Run the Debug Script

I've created a diagnostic tool to help identify the issue. Run this from the backend directory:

```powershell
cd backend
python debug_anomalies.py path\to\your\dataset.csv
```

This will show you:
- ✅ What scores your data is getting
- ✅ How many anomalies at different thresholds
- ✅ Recommended threshold for your data
- ✅ Top 10 anomalies in your dataset

**Example output**:
```
ANOMALY DETECTION DEBUG
========================

1. LOADING DATA...
   ✅ Loaded 1000 records
   
9. ENSEMBLE PREDICTIONS...
   📊 Ensemble scores:
      Min:  0.12
      Max:  0.45  ← Your max score
      Mean: 0.25
      
10. APPLYING THRESHOLD (default = 0.6)...
   🎯 Anomalies at threshold 0.6: 0 (0.00%)  ← Problem!
   
   📊 Different thresholds:
      Threshold 0.3: 150 anomalies (15.00%)  ← Use this!
      Threshold 0.4:  50 anomalies (5.00%)
      Threshold 0.5:   5 anomalies (0.50%)
      Threshold 0.6:   0 anomalies (0.00%)

RECOMMENDATIONS:
❌ NO ANOMALIES DETECTED WITH CURRENT THRESHOLD (0.6)
💡 SOLUTIONS:
   1. Lower the ANOMALY_THRESHOLD in config.py
      → Try ANOMALY_THRESHOLD = 0.3 (150 anomalies)
```

## 4. 🎯 Quick Fixes (In Order of Likelihood)

### Fix #1: Lower Threshold (90% of cases)
```python
# backend/app/core/config.py (line 62)
ANOMALY_THRESHOLD: float = 0.4  # Change from 0.6
```

### Fix #2: Check Model Ensemble Weights
```python
# backend/app/core/config.py (lines 65-66)
ISOLATION_FOREST_WEIGHT: float = 0.5  # Try 0.5
LSTM_WEIGHT: float = 0.5              # Try 0.5
```

### Fix #3: Adjust Spike/Drop Thresholds
```python
# backend/app/core/config.py (lines 63-64)
SPIKE_THRESHOLD: float = 2.0  # Lower from 2.5 (more sensitive)
DROP_THRESHOLD: float = 0.4   # Higher from 0.3 (more sensitive)
```

## 5. 🧪 Test with Sample Data

Try with the included sample data first to verify the system works:

```powershell
cd backend
python debug_anomalies.py ../ml/data/sample_data.csv
```

If sample data shows anomalies but your data doesn't, the issue is with your data format or distribution.

## 6. 🔄 After Making Changes

1. **Save changes** to `config.py`
2. **Restart the backend** server (Ctrl+C, then restart)
3. **Re-run analysis** on your dataset
4. **Check results** - anomalies should now appear

## 7. 📋 Checklist

Before asking for help, verify:

- [ ] Checked ANOMALY_THRESHOLD value (try 0.4 or 0.3)
- [ ] CSV has numeric consumption column
- [ ] Dataset has at least 50+ rows
- [ ] Ran debug_anomalies.py script
- [ ] Restarted backend after config changes
- [ ] Verified models are loaded (check server startup logs)

## 8. 🎓 Understanding Anomaly Scores

The system combines two models:

1. **Isolation Forest** (40% weight)
   - Detects outliers in consumption patterns
   - Good for unusual consumption values
   
2. **LSTM Autoencoder** (60% weight)
   - Detects deviations from temporal patterns
   - Good for unexpected sequences

**Final Score** = (0.4 × IF_score) + (0.6 × LSTM_score)

If final score ≥ ANOMALY_THRESHOLD → Anomaly detected ✅

## 9. 🚀 Typical Score Distributions

**Normal Data**:
- Most scores: 0.2 - 0.4
- Few scores: 0.4 - 0.6
- Rare scores: > 0.6

**With Anomalies**:
- Most scores: 0.2 - 0.5
- Some scores: 0.5 - 0.7
- Clear anomalies: > 0.7

## 10. 💡 Best Practices

### For Electricity Data:
- **Use threshold 0.3-0.4** for initial analysis
- **Check top 10 anomalies** to validate they're real
- **Adjust threshold** based on false positive rate
- **Consider seasonal patterns** (models trained on sample data)

### If Still No Anomalies:
1. Your data might be very uniform (all normal)
2. Models might need retraining on your specific data
3. Data might need preprocessing (outlier removal, normalization)

## 11. 📞 Still Need Help?

Run this command and share the output:

```powershell
cd backend
python debug_anomalies.py path\to\your\data.csv > anomaly_debug.txt
```

The output file will contain:
- Data statistics
- Model scores
- Threshold analysis
- Recommendations

Share `anomaly_debug.txt` for detailed troubleshooting.

---

## Quick Reference

| Issue | Solution | Config Line |
|-------|----------|-------------|
| No anomalies detected | Lower ANOMALY_THRESHOLD to 0.4 | Line 62 |
| Too many false positives | Increase ANOMALY_THRESHOLD to 0.6 | Line 62 |
| Missing spikes | Lower SPIKE_THRESHOLD to 2.0 | Line 63 |
| Missing drops | Increase DROP_THRESHOLD to 0.4 | Line 64 |
| Models not loaded | Check ../ml/models/saved/ exists | - |

---

**Remember**: After ANY config change, restart the backend server!

```powershell
# Stop server (Ctrl+C)
cd backend
.\venv\Scripts\Activate
uvicorn app.main:app --reload
```
