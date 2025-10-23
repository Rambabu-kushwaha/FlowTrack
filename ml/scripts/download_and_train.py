"""
Download Kaggle Dataset and Train Models
This script automates downloading the electricity theft dataset and training models
"""

import os
import sys
import subprocess
from pathlib import Path
import shutil


def check_kaggle_credentials():
    """Check if Kaggle credentials are configured"""
    
    kaggle_dir = Path.home() / ".kaggle"
    kaggle_json = kaggle_dir / "kaggle.json"
    
    if not kaggle_json.exists():
        print("\n⚠️  Kaggle credentials not found!")
        print("\n📋 To download from Kaggle, you need to:")
        print("   1. Go to https://www.kaggle.com/settings")
        print("   2. Scroll to 'API' section")
        print("   3. Click 'Create New API Token'")
        print("   4. This will download kaggle.json")
        print(f"   5. Place kaggle.json in: {kaggle_dir}")
        print("\nAlternatively, manually download the dataset from:")
        print("   https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection")
        print(f"   And place the CSV file in: {Path(__file__).parent.parent / 'data' / 'raw'}")
        return False
    
    return True


def install_kaggle():
    """Install Kaggle API if not already installed"""
    
    try:
        import kaggle
        print("✅ Kaggle API already installed")
        return True
    except ImportError:
        print("📦 Installing Kaggle API...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "kaggle"])
            print("✅ Kaggle API installed successfully")
            return True
        except Exception as e:
            print(f"❌ Failed to install Kaggle API: {e}")
            return False


def download_dataset(data_dir):
    """Download the electricity theft dataset from Kaggle"""
    
    print("\n📥 Downloading dataset from Kaggle...")
    
    dataset_name = "sreen28g10/electricity-theft-detection"
    
    try:
        # Import kaggle after installation
        import kaggle
        
        # Download dataset
        kaggle.api.dataset_download_files(
            dataset_name,
            path=data_dir,
            unzip=True
        )
        
        print(f"✅ Dataset downloaded to: {data_dir}")
        
        # List downloaded files
        files = list(data_dir.glob("*.csv"))
        print(f"   Downloaded files: {[f.name for f in files]}")
        
        return True
        
    except Exception as e:
        print(f"❌ Failed to download dataset: {e}")
        return False


def main():
    """Main execution"""
    
    print("=" * 60)
    print("FlowTrack - Dataset Download & Model Training")
    print("=" * 60)
    
    # Setup paths
    script_dir = Path(__file__).parent
    data_dir = script_dir.parent / "data" / "raw"
    data_dir.mkdir(parents=True, exist_ok=True)
    
    # Check if dataset already exists
    existing_files = list(data_dir.glob("*.csv"))
    
    if existing_files:
        print(f"\n✅ Dataset already exists: {[f.name for f in existing_files]}")
        response = input("\n🔄 Do you want to re-download? (y/N): ").strip().lower()
        if response != 'y':
            print("Skipping download, using existing data...")
        else:
            # Clear existing data
            for f in existing_files:
                f.unlink()
            
            # Download
            if not install_kaggle():
                return
            
            if not check_kaggle_credentials():
                return
            
            if not download_dataset(data_dir):
                return
    else:
        # Download dataset
        if not install_kaggle():
            print("\n⚠️  Manual download required:")
            print("   1. Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection")
            print("   2. Download the dataset")
            print(f"   3. Extract CSV files to: {data_dir}")
            print("   4. Run this script again")
            return
        
        if not check_kaggle_credentials():
            return
        
        if not download_dataset(data_dir):
            return
    
    # Train models
    print("\n" + "=" * 60)
    print("🚀 Starting model training...")
    print("=" * 60)
    
    train_script = script_dir / "train_models.py"
    
    try:
        subprocess.check_call([sys.executable, str(train_script)])
        print("\n✅ Training completed successfully!")
    except Exception as e:
        print(f"\n❌ Training failed: {e}")


if __name__ == "__main__":
    main()
