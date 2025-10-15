# Quick Start Script for GitHub Repo Backup Tool

Write-Host "=== GitHub Repo Backup Tool - Quick Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (!(Test-Path ".env")) {
    Write-Host "⚠️  .env file not found!" -ForegroundColor Yellow
    Write-Host "Creating .env from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "✅ .env created. Please edit it with your credentials." -ForegroundColor Green
    Write-Host ""
    Write-Host "Required credentials:" -ForegroundColor Cyan
    Write-Host "  1. GitHub OAuth (Client ID & Secret)" -ForegroundColor White
    Write-Host "  2. MongoDB Atlas URI" -ForegroundColor White
    Write-Host "  3. AWS S3 (Access Key, Secret, Bucket)" -ForegroundColor White
    Write-Host "  4. JWT Secret (random string)" -ForegroundColor White
    Write-Host ""
    Write-Host "See SETUP.md for detailed instructions." -ForegroundColor Cyan
    Write-Host ""
    Read-Host "Press Enter after updating .env to continue"
}

# Check if node_modules exists
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Dependencies already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Cyan
Write-Host "  Development: npm run dev" -ForegroundColor White
Write-Host "  Production:  npm start" -ForegroundColor White
Write-Host ""
Write-Host "To run tests:" -ForegroundColor Cyan
Write-Host "  npm test" -ForegroundColor White
Write-Host ""
Write-Host "Access at: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

# Ask if user wants to start dev server
$response = Read-Host "Start development server now? (y/n)"
if ($response -eq 'y' -or $response -eq 'Y') {
    Write-Host ""
    Write-Host "🚀 Starting development server..." -ForegroundColor Green
    Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
    Write-Host ""
    npm run dev
}
