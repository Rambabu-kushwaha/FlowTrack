# 🎚️ Interactive Anomaly Threshold Configuration

## ✨ New Feature: Real-Time Threshold Adjustment

You now have a **dedicated configuration page** where you can adjust anomaly detection thresholds and see the impact **in real-time with interactive graphs**!

## 🚀 How to Access

1. **Click "Threshold Config"** in the sidebar (left navigation)
   - Icon: Sliders (🎚️)
   - Located between "Reports" and "Settings"

2. Or navigate directly to: `http://localhost:9002/anomaly-config`

## 📊 What You'll See

### Left Panel: Configuration Controls

**5 Interactive Sliders**:

1. **Anomaly Threshold** (0.1 - 0.9)
   - Base detection level
   - Lower = More sensitive (more anomalies)
   - Higher = More strict (fewer, confident anomalies)
   - **Recommended: 0.4**

2. **Spike Threshold** (1.5× - 4.0×)
   - How many standard deviations above mean = spike
   - Lower = Detect smaller spikes
   - **Recommended: 2.0-2.5**

3. **Drop Threshold** (0.1 - 0.6)
   - Consumption below mean × threshold = drop
   - Lower = More strict drop detection
   - **Recommended: 0.3-0.4**

4. **Isolation Forest Weight** (0% - 100%)
   - ML model weight for outlier detection
   - **Default: 40%**

5. **LSTM Weight** (0% - 100%)
   - ML model weight for temporal patterns
   - **Default: 60%**
   - Note: IF + LSTM = 100%

### Right Panel: Live Visualizations

**6 Dynamic Graphs** that update as you adjust sliders:

1. **Consumption Pattern with Detected Anomalies**
   - Blue line: Actual consumption
   - Green dashed line: Rolling mean
   - Red vertical lines: Detected anomalies
   - Shows exactly where anomalies are flagged

2. **Anomaly Score Distribution**
   - Red area chart showing anomaly scores over time
   - Red dashed line: Your current threshold
   - Points above line = detected anomalies
   - **Real-time count displayed**

3. **Score Range Distribution**
   - Bar chart histogram
   - Shows how many records fall in each score range
   - Color-coded: Green (normal) → Red (high scores)

4. **Consumption vs Anomaly Score**
   - Scatter plot
   - Blue dots: Normal records
   - Red dots: Anomalies
   - Shows correlation between consumption and scores

5. **Statistics Summary**
   - 3 cards showing:
     - Normal Records count
     - Anomalies count
     - Average score

## 🎯 How to Use

### Step 1: Adjust Threshold
1. Move the **Anomaly Threshold** slider
2. Watch graphs update instantly
3. See anomaly count change in real-time

### Step 2: Fine-Tune Detection
1. Adjust **Spike** and **Drop** thresholds
2. Observe which points get classified as spikes/drops
3. Balance sensitivity vs false positives

### Step 3: Optimize Model Weights
1. Adjust **IF Weight** and **LSTM Weight**
2. See how ensemble scoring changes
3. Find optimal balance for your data

### Step 4: Save Configuration
1. Click **"Save Settings"** button (blue)
2. Settings will be applied to future analyses
3. Click **"Reset"** to restore defaults

## 💡 Recommended Workflow

### For First-Time Setup:
1. Start with **Anomaly Threshold = 0.4**
2. Keep spike/drop thresholds at defaults
3. Run analysis on sample data
4. Check if results make sense

### If Too Many False Positives:
1. **Increase** Anomaly Threshold (0.5 or 0.6)
2. **Increase** Spike Threshold (2.8 or 3.0)
3. **Decrease** Drop Threshold (0.2 or 0.25)

### If Missing Real Anomalies:
1. **Decrease** Anomaly Threshold (0.3 or 0.35)
2. **Decrease** Spike Threshold (2.0 or 2.2)
3. **Increase** Drop Threshold (0.4 or 0.45)

## 📈 Understanding the Graphs

### Graph 1: Consumption Pattern
- **What it shows**: Your actual data with anomaly markers
- **What to look for**: Red lines should mark unusual consumption
- **Tip**: Zoom in mentally - are the marked points actually unusual?

### Graph 2: Score Distribution
- **What it shows**: How anomaly scores vary over time
- **What to look for**: Peaks above threshold line
- **Tip**: If too many peaks, raise threshold; if too few, lower it

### Graph 3: Score Histogram
- **What it shows**: How records are distributed across score ranges
- **What to look for**: Most should be in green/blue (0.0-0.4)
- **Tip**: If most are in orange/red, your threshold might be too low

### Graph 4: Scatter Plot
- **What it shows**: Relationship between consumption and scores
- **What to look for**: High consumption → High scores (expected)
- **Tip**: Red dots below threshold line = need lower threshold

## 🎓 Best Practices

### For Electricity Grid Data:

1. **Start Conservative**: Begin with threshold 0.4-0.5
2. **Review Top Anomalies**: Check if detected anomalies make sense
3. **Adjust Gradually**: Change thresholds by 0.05-0.1 at a time
4. **Test Multiple Days**: Try different datasets to validate settings
5. **Document Settings**: Note what works for your specific grid

### Threshold Guidelines by Use Case:

| Use Case | Anomaly Threshold | Spike | Drop |
|----------|------------------|-------|------|
| **Theft Detection** | 0.3-0.4 (sensitive) | 2.5 | 0.3 |
| **Maintenance Alerts** | 0.4-0.5 (balanced) | 2.0 | 0.4 |
| **Billing Review** | 0.5-0.6 (strict) | 3.0 | 0.2 |
| **General Monitoring** | 0.4 (recommended) | 2.5 | 0.3 |

## 🔧 Technical Details

### Sample Data:
- 100 simulated data points
- Includes intentional spikes at indices 25, 50, 75
- Includes intentional drops at indices 35, 65
- Based on realistic consumption patterns

### Real-Time Updates:
- All graphs re-render on slider change
- Anomaly classification recalculates instantly
- No server requests needed (client-side simulation)

### Scoring Algorithm:
```
Final Score = (IF_Weight × IF_Score) + (LSTM_Weight × LSTM_Score)
Is_Anomaly = (Final_Score >= Anomaly_Threshold)
```

## 🚀 What's Next?

After configuring thresholds:

1. **Save your settings**
2. Go to **Upload Data** page
3. Upload your real electricity data
4. Run analysis with your optimized thresholds
5. Review results in **Analysis** page

## 📞 Need Help?

### Issue: No anomalies detected
- **Solution**: Lower Anomaly Threshold to 0.3 or 0.4

### Issue: Too many false positives
- **Solution**: Increase Anomaly Threshold to 0.6 or 0.7

### Issue: Graphs not updating
- **Solution**: Refresh page, check browser console for errors

### Issue: Settings not saving
- **Solution**: Currently saves to frontend state only. Backend integration coming soon!

## 🎨 UI Features

- **Color-coded sliders**: Each threshold has unique color
- **Real-time counters**: See detection count update instantly
- **Interactive legends**: Hover over graph elements for details
- **Responsive design**: Works on desktop and tablet
- **Professional gradients**: Visual appeal for authority use

---

## 🎯 Quick Reference Card

| Setting | Range | Default | Purpose |
|---------|-------|---------|---------|
| Anomaly Threshold | 0.1-0.9 | 0.6 | Main detection cutoff |
| Spike Threshold | 1.5-4.0× | 2.5× | Spike sensitivity |
| Drop Threshold | 0.1-0.6 | 0.3 | Drop sensitivity |
| IF Weight | 0-100% | 40% | Outlier detection weight |
| LSTM Weight | 0-100% | 60% | Temporal pattern weight |

**Remember**: Lower threshold = More detections!

---

**🌟 This is your visual playground to perfect anomaly detection for your electricity grid!**

Adjust sliders, watch graphs, find the sweet spot, and save your configuration. Your analyses will use these optimized settings automatically.
