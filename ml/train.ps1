# FlowTrack Model Training Script
# This script downloads the Kaggle dataset and trains the ML models

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "FlowTrack - Model Training Setup" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check Python
Write-Host "Checking Python installation..." -ForegroundColor Yellow
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Python found: $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Python not found. Please install Python 3.8 or higher." -ForegroundColor Red
    exit 1
}

# Create virtual environment if it doesn't exist
$venvPath = "venv"
if (-not (Test-Path $venvPath)) {
    Write-Host ""
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv $venvPath
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
}

# Activate virtual environment
Write-Host ""
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"
Write-Host "✓ Virtual environment activated" -ForegroundColor Green

# Install dependencies
Write-Host ""
Write-Host "Installing ML dependencies..." -ForegroundColor Yellow
pip install -q -r requirements.txt
Write-Host "✓ Dependencies installed" -ForegroundColor Green

# Install Kaggle API
Write-Host ""
Write-Host "Installing Kaggle API..." -ForegroundColor Yellow
pip install -q kaggle
Write-Host "✓ Kaggle API installed" -ForegroundColor Green

# Check for Kaggle credentials
$kaggleDir = "$env:USERPROFILE\.kaggle"
$kaggleJson = "$kaggleDir\kaggle.json"

Write-Host ""
Write-Host "Checking Kaggle credentials..." -ForegroundColor Yellow

if (Test-Path $kaggleJson) {
    Write-Host "✓ Kaggle credentials found" -ForegroundColor Green
    
    # Download dataset
    Write-Host ""
    Write-Host "Downloading dataset from Kaggle..." -ForegroundColor Yellow
    Write-Host "Dataset: electricity-theft-detection" -ForegroundColor Cyan
    
    $dataDir = "data\raw"
    if (-not (Test-Path $dataDir)) {
        New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
    }
    
    # Download using Kaggle API
    kaggle datasets download -d sreen28g10/electricity-theft-detection -p $dataDir --unzip
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Dataset downloaded successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to download dataset" -ForegroundColor Red
        Write-Host "You can manually download from: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "✗ Kaggle credentials not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "To use Kaggle API, follow these steps:" -ForegroundColor Yellow
    Write-Host "1. Go to https://www.kaggle.com/settings" -ForegroundColor White
    Write-Host "2. Scroll to 'API' section" -ForegroundColor White
    Write-Host "3. Click 'Create New API Token'" -ForegroundColor White
    Write-Host "4. This will download kaggle.json" -ForegroundColor White
    Write-Host "5. Create folder: $kaggleDir" -ForegroundColor White
    Write-Host "6. Move kaggle.json to: $kaggleJson" -ForegroundColor White
    Write-Host ""
    Write-Host "Alternatively, manually download the dataset:" -ForegroundColor Yellow
    Write-Host "1. Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection" -ForegroundColor White
    Write-Host "2. Download the dataset" -ForegroundColor White
    Write-Host "3. Extract CSV files to: .\data\raw\" -ForegroundColor White
    Write-Host ""
    
    $response = Read-Host "Have you manually downloaded the dataset? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Exiting... Please download the dataset first." -ForegroundColor Red
        exit 1
    }
}

# Train models
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Starting Model Training" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This may take 10-30 minutes depending on your hardware..." -ForegroundColor Yellow
Write-Host ""

python scripts\train_models.py

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host "✓ Training Completed Successfully!" -ForegroundColor Green
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Trained models are saved in: .\models\saved\" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. The backend will automatically load the new models on next restart" -ForegroundColor White
    Write-Host "2. Or manually restart the backend server" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "✗ Training failed. Please check the error messages above." -ForegroundColor Red
    exit 1
}
