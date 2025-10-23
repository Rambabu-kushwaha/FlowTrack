"""
Generate Realistic Electricity Consumption Data with Anomalies
This creates test datasets that match the training data format (133 features)
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from pathlib import Path

def generate_realistic_electricity_data(num_samples=1000, anomaly_rate=0.1):
    """
    Generate realistic electricity consumption data with FFT features
    
    Args:
        num_samples: Number of hourly records to generate
        anomaly_rate: Percentage of records that should be anomalies (0.0 to 1.0)
    
    Returns:
        DataFrame with 133 features matching training data format
    """
    
    print(f"\n📊 Generating {num_samples} samples with {anomaly_rate*100:.1f}% anomalies...")
    
    # Time series
    start_time = datetime(2024, 1, 1)
    timestamps = [start_time + timedelta(hours=i) for i in range(num_samples)]
    
    data = {
        'Timestamp': timestamps,
        'Voltage (V)': [],
        'Current (A)': [],
        'Power Usage (kW)': [],
        'Frequency (Hz)': [],
        'Fault Indicator': []
    }
    
    # Add 128 FFT columns (Fast Fourier Transform coefficients)
    for i in range(1, 129):
        data[f'FFT_{i}'] = []
    
    # Determine which samples will be anomalies
    num_anomalies = int(num_samples * anomaly_rate)
    anomaly_indices = set(np.random.choice(num_samples, num_anomalies, replace=False))
    
    # Track anomaly types for reporting
    anomaly_breakdown = {'theft': 0, 'spike': 0, 'fault': 0, 'drop': 0}
    
    for i in range(num_samples):
        hour = timestamps[i].hour
        day_of_week = timestamps[i].weekday()
        is_weekend = day_of_week >= 5
        is_anomaly = i in anomaly_indices
        
        # Normal patterns based on time of day and week
        if not is_anomaly:
            # Normal voltage: 220V ± 10V (standard household)
            voltage = np.random.normal(220, 5)
            
            # Normal current varies by time of day
            if 6 <= hour <= 9:  # Morning peak
                base_current = 18
            elif 10 <= hour <= 17:  # Daytime
                base_current = 12 if not is_weekend else 15
            elif 18 <= hour <= 22:  # Evening peak
                base_current = 20
            else:  # Night
                base_current = 8
            
            current = np.random.normal(base_current, 2)
            current = max(2, current)  # Minimum current
            
            # Power = V × I × power_factor (realistic power factor)
            power_factor = np.random.uniform(0.85, 0.95)
            power = (voltage * current * power_factor) / 1000  # Convert to kW
            
            # Normal frequency: 50Hz ± 0.3Hz
            frequency = np.random.normal(50, 0.2)
            
            fault = 0  # No fault
            
            # Normal FFT pattern (decaying exponentials - typical for power signals)
            fft_base = np.random.exponential(0.8)
            
        else:
            # Anomaly patterns - choose type
            anomaly_type = np.random.choice(
                ['theft', 'spike', 'fault', 'drop'],
                p=[0.4, 0.3, 0.2, 0.1]  # Theft most common
            )
            anomaly_breakdown[anomaly_type] += 1
            
            if anomaly_type == 'theft':
                # ELECTRICITY THEFT: Low power reading despite normal voltage/current
                # This is the #1 indicator of meter tampering/bypass
                voltage = np.random.normal(220, 5)
                current = np.random.normal(15, 2)  # Normal current actually flowing
                
                # But reported power is suspiciously low! (meter bypassed)
                power = np.random.normal(1.2, 0.3)  # Should be ~3.1kW but shows 1.2kW
                
                frequency = np.random.normal(50, 0.3)
                fault = 2  # Theft indicator
                
                # Theft FFT pattern: High harmonics (illegal connections cause distortions)
                fft_base = np.random.exponential(1.5)
                
            elif anomaly_type == 'spike':
                # POWER SPIKE: Sudden high consumption
                voltage = np.random.normal(235, 5)  # Higher voltage
                current = np.random.normal(30, 4)  # High current
                power = np.random.normal(7, 0.8)  # Very high power
                frequency = np.random.normal(50, 0.3)
                fault = 1  # Anomaly indicator
                
                # Spike FFT: Sharp peak in lower frequencies
                fft_base = np.random.exponential(2.0)
                
            elif anomaly_type == 'drop':
                # CONSUMPTION DROP: Abnormally low usage (could be meter issue)
                voltage = np.random.normal(215, 8)
                current = np.random.normal(3, 1)  # Very low current
                power = np.random.normal(0.5, 0.2)  # Very low power
                frequency = np.random.normal(50, 0.3)
                fault = 1
                
                # Drop FFT: Weak signal across all frequencies
                fft_base = np.random.exponential(0.3)
                
            else:  # fault
                # EQUIPMENT FAULT: Unstable readings
                voltage = np.random.normal(200, 20)  # Unstable voltage
                current = np.random.normal(12, 6)  # Erratic current
                power = np.random.normal(2.5, 1.2)  # Erratic power
                frequency = np.random.normal(48, 1.5)  # Frequency deviation!
                fault = 1
                
                # Fault FFT: Irregular pattern with multiple peaks
                fft_base = np.random.exponential(1.2)
        
        # Ensure realistic bounds
        voltage = np.clip(voltage, 180, 250)
        current = np.clip(current, 0.5, 40)
        power = np.clip(power, 0.1, 10)
        frequency = np.clip(frequency, 47, 53)
        
        data['Voltage (V)'].append(voltage)
        data['Current (A)'].append(current)
        data['Power Usage (kW)'].append(power)
        data['Frequency (Hz)'].append(frequency)
        data['Fault Indicator'].append(fault)
        
        # Generate 128 FFT features (frequency-domain features)
        # These are CRITICAL for detecting meter tampering
        for j in range(1, 129):
            # FFT coefficients decay with frequency
            decay_factor = np.exp(-j / 30)
            
            if is_anomaly:
                # Anomalous FFT: More energy in higher harmonics
                noise_factor = 1 + 0.6 * np.random.random()
            else:
                # Normal FFT: Clean decay
                noise_factor = 1 + 0.1 * np.random.random()
            
            fft_value = fft_base * decay_factor * noise_factor
            data[f'FFT_{j}'].append(fft_value)
    
    df = pd.DataFrame(data)
    
    print(f"✅ Generated {num_samples} records with {len(df.columns)} features")
    print(f"   Total Anomalies: {num_anomalies} ({(num_anomalies/num_samples)*100:.1f}%)")
    print(f"   - Theft: {anomaly_breakdown['theft']} ({(anomaly_breakdown['theft']/num_anomalies)*100:.1f}%)")
    print(f"   - Spikes: {anomaly_breakdown['spike']} ({(anomaly_breakdown['spike']/num_anomalies)*100:.1f}%)")
    print(f"   - Faults: {anomaly_breakdown['fault']} ({(anomaly_breakdown['fault']/num_anomalies)*100:.1f}%)")
    print(f"   - Drops: {anomaly_breakdown['drop']} ({(anomaly_breakdown['drop']/num_anomalies)*100:.1f}%)")
    print(f"   Voltage: {df['Voltage (V)'].min():.1f}V - {df['Voltage (V)'].max():.1f}V")
    print(f"   Power: {df['Power Usage (kW)'].min():.2f}kW - {df['Power Usage (kW)'].max():.2f}kW")
    
    return df, anomaly_breakdown

def main():
    """Generate test datasets of various sizes"""
    
    print("=" * 70)
    print("🎯 FlowTrack - Realistic Electricity Data Generator")
    print("=" * 70)
    print("\nThis creates test datasets with:")
    print("  • Realistic voltage, current, power, frequency patterns")
    print("  • 128 FFT features (matches training data)")
    print("  • Multiple anomaly types (theft, spike, fault, drop)")
    print("  • Time-of-day and day-of-week variations")
    
    # Create uploads directory if it doesn't exist
    uploads_dir = Path('uploads')
    uploads_dir.mkdir(exist_ok=True)
    
    datasets = [
        ('test_electricity_small_500.csv', 500, 0.15),
        ('test_electricity_medium_2000.csv', 2000, 0.12),
        ('test_electricity_large_10000.csv', 10000, 0.10),
    ]
    
    total_anomalies = {'theft': 0, 'spike': 0, 'fault': 0, 'drop': 0}
    
    for filename, num_samples, anomaly_rate in datasets:
        print(f"\n{'='*70}")
        print(f"📁 Creating: {filename}")
        print(f"{'='*70}")
        
        df, anomalies = generate_realistic_electricity_data(num_samples, anomaly_rate)
        
        # Update totals
        for key in total_anomalies:
            total_anomalies[key] += anomalies[key]
        
        # Save
        output_path = uploads_dir / filename
        df.to_csv(output_path, index=False)
        print(f"💾 Saved: {output_path}")
        print(f"   Size: {output_path.stat().st_size / 1024:.1f} KB")
    
    print(f"\n{'='*70}")
    print("✅ All Test Datasets Generated Successfully!")
    print(f"{'='*70}")
    
    print(f"\n📊 Total Statistics Across All Datasets:")
    print(f"   Total Anomalies: {sum(total_anomalies.values())}")
    for anomaly_type, count in total_anomalies.items():
        print(f"   - {anomaly_type.capitalize()}: {count}")
    
    print(f"\n🎯 Next Steps:")
    print(f"   1. Go to FlowTrack web interface")
    print(f"   2. Upload one of these files:")
    for filename, _, _ in datasets:
        print(f"      • {filename}")
    print(f"   3. Run analysis with ANOMALY_THRESHOLD=0.25")
    print(f"   4. View detected anomalies with explanations")
    
    print(f"\n💡 Tips:")
    print(f"   • Start with small dataset (500 samples) for quick testing")
    print(f"   • Medium dataset (2000) for realistic simulation")
    print(f"   • Large dataset (10000) for performance testing")
    print(f"   • Adjust thresholds in config.py for sensitivity")
    
    print(f"\n{'='*70}\n")

if __name__ == "__main__":
    main()
