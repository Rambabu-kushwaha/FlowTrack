# FlowTrack - Initialization Helper

Write-Host "🎉 Welcome to FlowTrack Setup!" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

# Check Python
Write-Host "Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found. Please install Python 3.10+" -ForegroundColor Red
    exit 1
}

# Check Node
Write-Host "`nChecking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

Write-Host "`n" -ForegroundColor Cyan
Write-Host "📋 Setup Steps:" -ForegroundColor Cyan
Write-Host "===============" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣  Download Kaggle Dataset" -ForegroundColor Yellow
Write-Host "   → Go to: https://www.kaggle.com/datasets/sreen28g10/electricity-theft-detection"
Write-Host "   → Download CSV file"
Write-Host "   → Place in: ml/data/raw/"
Write-Host ""

$datasetExists = Test-Path "ml\data\raw\*.csv"
if ($datasetExists) {
    Write-Host "   ✅ Dataset found!" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Dataset not found. Please download it first." -ForegroundColor Red
    $continue = Read-Host "   Continue anyway? (y/n)"
    if ($continue -ne "y") {
        exit 0
    }
}

Write-Host ""
Write-Host "2️⃣  Train ML Models (Optional - can do later)" -ForegroundColor Yellow
$trainNow = Read-Host "   Train models now? This takes 5-10 minutes (y/n)"

if ($trainNow -eq "y") {
    Write-Host "   Training models..." -ForegroundColor Cyan
    Set-Location ml
    pip install -r requirements.txt
    python scripts\train_models.py
    Set-Location ..
    Write-Host "   ✅ Models trained!" -ForegroundColor Green
} else {
    Write-Host "   ⏭️  Skipped. Run later with: python ml/scripts/train_models.py" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "3️⃣  Setup Backend" -ForegroundColor Yellow
$setupBackend = Read-Host "   Setup backend now? (y/n)"

if ($setupBackend -eq "y") {
    Write-Host "   Setting up backend..." -ForegroundColor Cyan
    Set-Location backend
    
    # Create venv
    if (-not (Test-Path "venv")) {
        Write-Host "   Creating virtual environment..." -ForegroundColor Cyan
        python -m venv venv
    }
    
    # Activate venv
    Write-Host "   Activating virtual environment..." -ForegroundColor Cyan
    .\venv\Scripts\Activate.ps1
    
    # Install dependencies
    Write-Host "   Installing dependencies..." -ForegroundColor Cyan
    pip install -r requirements.txt
    
    # Copy .env
    if (-not (Test-Path ".env")) {
        Write-Host "   Creating .env file..." -ForegroundColor Cyan
        Copy-Item .env.example .env
        Write-Host "   ⚠️  Please edit backend/.env and set your SECRET_KEY!" -ForegroundColor Yellow
    }
    
    Set-Location ..
    Write-Host "   ✅ Backend setup complete!" -ForegroundColor Green
}

Write-Host ""
Write-Host "4️⃣  Setup Frontend" -ForegroundColor Yellow
$setupFrontend = Read-Host "   Setup frontend now? (y/n)"

if ($setupFrontend -eq "y") {
    Write-Host "   Setting up frontend..." -ForegroundColor Cyan
    Set-Location frontend
    
    # Install dependencies
    Write-Host "   Installing dependencies (this may take a few minutes)..." -ForegroundColor Cyan
    npm install
    
    # Copy .env
    if (-not (Test-Path ".env")) {
        Write-Host "   Creating .env file..." -ForegroundColor Cyan
        Copy-Item .env.example .env
    }
    
    Set-Location ..
    Write-Host "   ✅ Frontend setup complete!" -ForegroundColor Green
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Start Backend:" -ForegroundColor Cyan
Write-Host "  cd backend"
Write-Host "  .\venv\Scripts\Activate"
Write-Host "  uvicorn app.main:app --reload"
Write-Host ""
Write-Host "Start Frontend (new terminal):" -ForegroundColor Cyan
Write-Host "  cd frontend"
Write-Host "  npm run dev"
Write-Host ""
Write-Host "Then open: http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Yellow
Write-Host "  - QUICKSTART.md - Quick setup guide"
Write-Host "  - README.md - Full documentation"
Write-Host "  - DEPLOYMENT.md - Production deployment"
Write-Host "  - PROJECT_SUMMARY.md - Complete feature overview"
Write-Host ""
Write-Host "Happy detecting! ⚡" -ForegroundColor Cyan
