# 📈 Time Series Visualization Guide

## Overview
The FlowTrack application now includes comprehensive **time series analysis charts** that display consumption patterns over time with clear anomaly markers, similar to professional electricity monitoring systems.

## New Features Added

### 1. **Main Time Series Chart** (Replaces Bar Graph)
Located in the main "Consumption Trends Analysis" section

**Features:**
- 📊 **Blue Line**: Shows actual energy consumption over time sequence
- 🔴 **Red Markers**: Highlight detected anomalies with color coding:
  - **Red dots** = Consumption spikes (sudden increases)
  - **Yellow dots** = Consumption drops (sudden decreases)  
  - **Orange dots** = Potential theft patterns
- ✨ **Interactive Tooltips**: Hover over any point to see:
  - Index number
  - Consumption value (kWh)
  - Anomaly score
  - Anomaly type (if detected)
- 📐 **Grid Background**: Clean professional grid for easy reading
- 📊 **Legend**: Shows what each line and marker represents

### 2. **Detailed Time Series with Dual Axes**
Located in new "Detailed Time Series Analysis" section

**Features:**
- 📈 **Dual Y-Axis Chart**:
  - Left axis (blue): Energy consumption (kWh)
  - Right axis (red): Anomaly detection score
- 🔵 **Blue Solid Line**: Actual consumption values
- ⚪ **Gray Dashed Line**: Anomaly score over time
- 🎯 **Enhanced Markers**: Anomaly points with glowing effect
- 📊 **Interactive Legend**: Click to show/hide data series

### 3. **Comprehensive Data Table**
Scrollable table showing all 50+ data points

**Columns:**
- Index (sequential number)
- Timestamp (when available)
- Consumption (kWh) - highlighted in blue
- Anomaly Score - shown with 4 decimal precision
- Type - color-coded badges (spike/drop/theft)
- Severity - color-coded badges (critical/high/medium/low)

**Features:**
- 🎨 **Color Highlighting**: Anomaly rows have red background
- 📥 **Export Button**: Download data as CSV file
- 📜 **Scrollable**: View up to 50 points with smooth scrolling
- 🔍 **Hover Effects**: Rows highlight on mouse over

## Visualization Key

### Chart Elements

| Element | Description | Color |
|---------|-------------|-------|
| 🔵 Solid Line | Energy Consumption | Blue (#3b82f6) |
| ⚪ Dashed Line | Anomaly Score | Gray (#9ca3af) |
| 🔴 Dot | Spike Anomaly | Red (#ef4444) |
| 🟡 Dot | Drop Anomaly | Yellow (#f59e0b) |
| 🟠 Dot | Theft Pattern | Orange (#f97316) |

### Severity Badges

| Severity | Badge Color | Meaning |
|----------|-------------|---------|
| Critical | Red | Immediate action required |
| High | Orange | Priority investigation |
| Medium | Yellow | Monitor closely |
| Low | Blue | Routine check |

## How to Use

### Step 1: View Analysis Results
1. Navigate to any completed analysis
2. Scroll to "Time Series Analysis with Anomaly Detection" section
3. Chart loads automatically with your data

### Step 2: Interact with Charts
- **Hover**: Place mouse over any point to see details
- **Legend**: Click legend items to show/hide data series
- **Zoom**: Use browser zoom (Ctrl + scroll) for closer inspection

### Step 3: Analyze Patterns
Look for:
- 📈 **Upward Trends**: Increasing consumption over time
- 📉 **Downward Trends**: Decreasing consumption patterns
- 🔴 **Spike Clusters**: Multiple red dots indicate recurring issues
- 🟡 **Drop Clusters**: Multiple yellow dots suggest tampering
- 🟠 **Theft Patterns**: Orange dots require field verification

### Step 4: Review Data Table
1. Scroll to "Detailed Data Points" table
2. Look for highlighted red rows (anomalies)
3. Check severity levels for priority
4. Click "Export Data" to download CSV for offline analysis

### Step 5: Export Data
1. Click the **"Export Data"** button (top right of detailed section)
2. CSV file downloads with format: `time-series-data-{analysis-id}.csv`
3. Contains all columns: Index, Timestamp, Consumption, Score, Type, Severity
4. Open in Excel or other analysis tools

## Understanding the Visualizations

### Consumption Line (Blue)
- **Normal Pattern**: Relatively smooth line with minor variations
- **Spike**: Sharp upward jump = unusual high usage
- **Drop**: Sharp downward jump = potential meter bypass

### Anomaly Score (Gray Dashed)
- **Low Score (< 0.4)**: Normal behavior, no anomaly
- **Medium Score (0.4 - 0.6)**: Borderline, monitor
- **High Score (> 0.6)**: Confirmed anomaly, investigate

### Anomaly Markers (Colored Dots)
- **Size**: Larger dot = more severe anomaly
- **Glow**: Pulsing effect = critical severity
- **Position**: Shows exact consumption value at anomaly point

## Example Interpretations

### Scenario 1: Consumption Spike with High Score
```
Consumption: 85.23 kWh (normally 40 kWh)
Anomaly Score: 0.89
Type: Spike (Red Dot)
Severity: Critical
```
**Action**: Urgent field inspection. Possible unauthorized load or meter malfunction.

### Scenario 2: Consumption Drop with Medium Score
```
Consumption: 5.12 kWh (normally 40 kWh)
Anomaly Score: 0.62
Type: Drop (Yellow Dot)
Severity: High
```
**Action**: Check for meter tampering or bypass. Customer may be using alternative source.

### Scenario 3: Theft Pattern with High Score
```
Consumption: 25.45 kWh (normally 40 kWh)
Anomaly Score: 0.75
Type: Theft (Orange Dot)
Severity: Critical
```
**Action**: Immediate investigation. Pattern suggests deliberate consumption concealment.

## Best Practices

### For Field Teams
1. **Priority Order**: Address anomalies by severity (Critical → High → Medium → Low)
2. **Pattern Recognition**: Look for clusters of same anomaly type in specific periods
3. **Verification**: Cross-check with customer complaints or maintenance reports
4. **Documentation**: Export CSV for field team records

### For Analysts
1. **Trend Analysis**: Compare multiple analyses to spot recurring patterns
2. **Threshold Tuning**: Use "Threshold Config" page if too many/few anomalies detected
3. **Statistical Review**: Check mean, std deviation in summary cards
4. **Correlation**: Look for relationships between consumption level and anomaly frequency

### For Management
1. **Dashboard View**: Focus on summary metrics at top of page
2. **Priority Focus**: Review "Actionable Recommendations" section first
3. **Resource Allocation**: Use severity distribution to assign field teams
4. **Performance Tracking**: Compare detection rates across multiple datasets

## Troubleshooting

### "No anomalies showing"
- Lower thresholds in **Threshold Config** page
- Check if dataset has actual anomalies (use debug script)
- Verify threshold settings: `config.py` values

### "Too many false positives"
- Increase `ANOMALY_THRESHOLD` (current: 0.4)
- Adjust `SPIKE_THRESHOLD` and `DROP_THRESHOLD`
- Use interactive sliders on Threshold Config page

### "Chart not rendering"
- Ensure analysis has completed successfully
- Check browser console for errors (F12)
- Verify backend is running (port 8000)
- Refresh page

### "Data table empty"
- Ensure anomalies were detected in analysis
- Check that `analysis.anomalies` array has data
- Review backend logs for processing errors

## Technical Details

### Data Preparation
```javascript
const anomalyChartData = analysis.anomalies?.slice(0, 50).map((a, idx) => ({
  index: idx,
  score: a.anomaly_score,
  consumption: a.consumption,
  type: a.anomaly_type
})) || []
```

### Chart Components
- **Library**: Recharts (React charting library)
- **Components Used**: LineChart, Scatter, CartesianGrid, XAxis, YAxis, Tooltip, Legend
- **Responsive**: Automatically adjusts to screen size
- **Performance**: Optimized for datasets up to 10,000+ points

### Color Scheme
- **Primary**: Blue (#3b82f6) - Trust, stability
- **Danger**: Red (#ef4444) - Critical issues
- **Warning**: Yellow/Amber (#f59e0b) - Caution
- **Alert**: Orange (#f97316) - High priority
- **Neutral**: Gray (#9ca3af) - Reference data

## Related Documentation

- **[THRESHOLD_CONFIG_GUIDE.md](./THRESHOLD_CONFIG_GUIDE.md)**: Configure detection thresholds
- **[TROUBLESHOOTING_ANOMALIES.md](./TROUBLESHOOTING_ANOMALIES.md)**: Fix detection issues
- **[README.md](./README.md)**: Main project documentation

## Support

If you encounter issues:
1. Check backend logs: `backend/logs/`
2. Review browser console (F12 → Console tab)
3. Verify configuration: `backend/app/core/config.py`
4. Test with sample dataset: `sample_data/grid_import_sample.csv`

## Version
- **Created**: December 2024
- **Last Updated**: December 2024
- **Compatibility**: FlowTrack v1.0+
- **Browser Support**: Chrome, Firefox, Edge, Safari (latest versions)
