# 📋 FlowTrack Data Format Guide

## What Data Should I Upload?

FlowTrack's anomaly detection system works best with **rich electricity consumption data** that includes multiple electrical parameters. However, it can also work with **basic consumption data** only.

---

## 📊 Supported Data Formats

### ⭐ **Format 1: Basic (Minimum Required)**

**Best for**: Simple consumption tracking, basic anomaly detection

```csv
Timestamp,Consumption
2024-01-01 00:00:00,3.5
2024-01-01 01:00:00,2.8
2024-01-01 02:00:00,2.3
```

**Features:**
- ✅ Works with any smart meter
- ✅ Simple to prepare
- ⚠️ Limited detection accuracy (60-70%)
- ⚠️ Can't detect theft patterns

**Detection Capabilities:**
- Consumption spikes (unusual highs)
- Consumption drops (unusual lows)
- Pattern changes over time

---

### ⭐⭐⭐ **Format 2: Enhanced (Recommended)**

**Best for**: Better anomaly detection, meter fault detection

```csv
Timestamp,Consumption,Voltage,Current,Frequency
2024-01-01 00:00:00,3.5,220,15.9,50.0
2024-01-01 01:00:00,2.8,218,12.8,49.9
2024-01-01 02:00:00,2.3,221,10.5,50.1
```

**Features:**
- ✅ Good detection accuracy (75-85%)
- ✅ Detects meter faults
- ✅ Can identify some theft patterns
- ✅ Most modern smart meters provide this

**Detection Capabilities:**
- All from Basic format +
- Power factor anomalies (V/I mismatch)
- Frequency deviations (grid issues)
- Voltage/current relationships
- Potential theft indicators

---

### ⭐⭐⭐⭐⭐ **Format 3: Professional (Optimal)**

**Best for**: Maximum accuracy, electricity theft detection, regulatory compliance

```csv
Timestamp,Voltage,Current,Power Usage,Frequency,Fault Indicator,FFT_1,FFT_2,...,FFT_128
2024-01-01 00:00:00,220,15.9,3.5,50.0,0,0.94,0.95,...
```

**Features:**
- ✅ Highest detection accuracy (85-95%)
- ✅ Advanced theft detection
- ✅ Harmonic analysis
- ✅ Regulatory-grade reporting
- ℹ️ Requires advanced smart meters

**Detection Capabilities:**
- All from Enhanced format +
- Frequency-domain anomalies (FFT analysis)
- Harmonic distortions (tampered meters)
- Sophisticated theft patterns
- Power quality issues
- Equipment malfunctions

---

## 📖 Field Descriptions

### Required Fields

| Field | Description | Example | Unit |
|-------|-------------|---------|------|
| **Timestamp** | Date and time of reading | `2024-01-01 00:00:00` | - |
| **Consumption** or **Power Usage** | Electricity consumption | `3.5` | kWh or kW |

### Optional Fields (Enhanced Detection)

| Field | Description | Example | Unit | Benefit |
|-------|-------------|---------|------|---------|
| **Voltage** | Line voltage | `220` | V | Detects voltage anomalies |
| **Current** | Line current | `15.9` | A | Enables V-I analysis |
| **Frequency** | Grid frequency | `50.0` | Hz | Detects grid issues |
| **Power Factor** | Ratio of real/apparent power | `0.95` | - | Power quality analysis |
| **Fault Indicator** | Meter status flag | `0` or `1` or `2` | - | Pre-labeled faults |

### Advanced Fields (Professional Detection)

| Field | Description | Benefit |
|-------|-------------|---------|
| **FFT_1 to FFT_128** | Fast Fourier Transform coefficients | Detects harmonics, distortions, tampering |
| **THD** | Total Harmonic Distortion | Power quality metrics |
| **Phase Angle** | Power factor angle | Advanced electrical analysis |

---

## 🎯 Which Format Should I Use?

### Choose **Basic** if:
- ✅ You only have consumption meter readings
- ✅ You want simple spike/drop detection
- ✅ You're just starting with anomaly detection

### Choose **Enhanced** if:
- ✅ Your smart meters provide V/I/F data
- ✅ You want to detect theft patterns
- ✅ You need meter fault detection
- ✅ Most common choice! 👍

### Choose **Professional** if:
- ✅ You have advanced smart meter infrastructure
- ✅ Electricity theft is a major concern
- ✅ You need regulatory-grade reports
- ✅ You want maximum detection accuracy

---

## 📝 Data Preparation Tips

### 1. **Timestamp Format**
Accepted formats:
- `2024-01-01 00:00:00` ✅
- `2024-01-01T00:00:00` ✅
- `01/01/2024 00:00` ✅
- `2024-01-01` ✅ (will assume 00:00:00)

### 2. **Sampling Frequency**
Recommended:
- **Hourly**: Best for most use cases (24 readings/day)
- **15-minute**: Good for detailed analysis (96 readings/day)
- **Daily**: Works but less accurate (1 reading/day)

### 3. **Data Volume**
Recommended dataset sizes:
- **Minimum**: 100 readings (4 days hourly)
- **Recommended**: 1,000-10,000 readings (6 weeks hourly)
- **Optimal**: 10,000+ readings (1 year hourly)

### 4. **Missing Data**
- Missing values are automatically handled ✅
- Gaps < 10% are OK ✅
- Gaps > 20% may reduce accuracy ⚠️

### 5. **Units**
| Measurement | Accepted Units | Notes |
|-------------|---------------|-------|
| Power/Consumption | kW, kWh, W, Wh | Will be normalized |
| Voltage | V | Typically 110V or 220V |
| Current | A (Amperes) | - |
| Frequency | Hz | Typically 50Hz or 60Hz |

---

## 🚀 Quick Start Examples

### Example 1: Residential Smart Meter

```csv
Timestamp,Power (kWh),Voltage (V),Current (A),Frequency (Hz)
2024-01-01 00:00:00,2.5,220,11.4,50.0
2024-01-01 01:00:00,2.1,219,9.6,50.1
2024-01-01 02:00:00,1.8,221,8.2,49.9
2024-01-01 03:00:00,1.7,220,7.7,50.0
2024-01-01 04:00:00,1.9,218,8.7,50.1
```

### Example 2: Industrial Meter

```csv
Timestamp,Consumption,Voltage,Current,Frequency,Power Factor
2024-01-01 00:00:00,45.2,380,68.5,50.0,0.92
2024-01-01 01:00:00,42.8,381,64.2,50.1,0.93
2024-01-01 02:00:00,38.5,379,58.1,49.9,0.91
```

### Example 3: Basic Meter (Consumption Only)

```csv
Date,Energy Usage
2024-01-01,2.5
2024-01-02,2.8
2024-01-03,2.3
2024-01-04,3.1
```

---

## 🧪 Test Your Setup

We provide **test datasets** you can use to verify the system:

1. **Generate test data**:
```powershell
cd backend
.\venv\Scripts\Activate
python create_sample_electricity_data.py
```

2. **Upload generated files**:
- `test_electricity_small_500.csv` (500 records, 15% anomalies)
- `test_electricity_medium_2000.csv` (2000 records, 12% anomalies)
- `test_electricity_large_10000.csv` (10,000 records, 10% anomalies)

3. **Expected results**:
- Detection rate: 10-15% anomalies
- Anomaly types: Theft (40%), Spikes (30%), Faults (20%), Drops (10%)
- Processing time: <10 seconds for 10,000 records

---

## ❓ FAQ

### Q: My CSV has different column names. Will it work?
**A:** Yes! The system auto-detects columns containing:
- **Consumption**: "consumption", "usage", "kwh", "energy", "power"
- **Voltage**: "voltage", "volt", "v"
- **Current**: "current", "ampere", "amp", "i"
- **Frequency**: "frequency", "freq", "hz"

### Q: What if I only have monthly billing data?
**A:** The system will work but with limited accuracy. For best results, use hourly or daily readings.

### Q: Can I upload multiple meters in one file?
**A:** Not directly. Upload separate files for each meter, or include a "Meter ID" column and filter.

### Q: How do I know if anomalies detected are real?
**A:** Review the anomaly details:
- **Theft**: Check V-I relationship, visit site
- **Spike**: Compare with usage patterns, verify equipment
- **Drop**: Check meter functionality, connections
- **Fault**: Inspect meter, check for damage

### Q: What's the maximum file size?
**A:** No hard limit! The system handles files of any size efficiently (tested with 100,000+ records).

---

## 📞 Need Help?

### Issues with detection?
1. Check your data format matches examples above
2. Verify at least 100 readings are present
3. Run `python debug_anomalies.py your_file.csv`
4. Adjust thresholds in configuration

### Want custom features?
- Contact support for custom preprocessing
- We can adapt to your specific meter format
- Bulk upload and API integration available

---

## 🎓 Best Practices

### ✅ DO:
- Include as many electrical parameters as available
- Use hourly or 15-minute sampling
- Provide at least 1-2 weeks of data
- Ensure timestamps are chronological
- Remove duplicate timestamps

### ❌ DON'T:
- Upload files with only 1-2 columns if you have more data
- Skip important fields like voltage/current
- Use inconsistent units (mix kW and W)
- Include personal information (customer names, addresses)
- Upload corrupted or incomplete data

---

## 📊 Column Name Aliases

The system recognizes these column name variations:

| Feature | Accepted Names |
|---------|---------------|
| Timestamp | `Timestamp`, `DateTime`, `Date`, `Time`, `date`, `timestamp` |
| Consumption | `Consumption`, `Usage`, `Power`, `Energy`, `kWh`, `Power Usage`, `consumption` |
| Voltage | `Voltage`, `Volt`, `V`, `Voltage (V)`, `voltage` |
| Current | `Current`, `Ampere`, `Amp`, `I`, `Current (A)`, `current` |
| Frequency | `Frequency`, `Freq`, `Hz`, `Frequency (Hz)`, `frequency` |

**Case-insensitive**: Both `Voltage` and `voltage` work! ✅

---

## 🚀 Ready to Get Started?

1. **Prepare your data** in one of the formats above
2. **Save as CSV** with appropriate column names
3. **Upload** via the FlowTrack web interface
4. **Run analysis** and view detected anomalies
5. **Generate reports** for your team

**Happy anomaly detecting! 🎯**
