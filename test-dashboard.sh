#!/bin/bash

# Dashboard Testing Script
# This script will test the dashboard and verify everything works

echo "🧪 Testing Mesa Communication Dashboard..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules not found. Running npm install..."
    npm install
fi

# Check if recharts is installed
if ! npm list recharts &> /dev/null; then
    echo "❌ recharts not installed. Installing..."
    npm install recharts
else
    echo "✅ recharts is installed"
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚠️  .env.local not found. Dashboard password will use default."
else
    echo "✅ .env.local exists"
fi

# Check for critical files
echo ""
echo "📁 Checking critical files..."

files=(
    "src/app/dashboard/page.jsx"
    "src/app/api/dashboard/metrics/route.js"
    "src/components/dashboard/CommunicationCharts.jsx"
    "src/components/dashboard/MetricCards.jsx"
    "src/components/dashboard/MetricCards.module.css"
    "src/app/dashboard/DashboardMetrics.module.css"
    "src/contexts/DashboardContext.jsx"
    "src/contexts/index.js"
)

all_files_exist=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file - MISSING!"
        all_files_exist=false
    fi
done

if [ "$all_files_exist" = false ]; then
    echo ""
    echo "❌ Some critical files are missing. Dashboard may not work."
    exit 1
fi

echo ""
echo "🚀 Starting development server (frontend only)..."
echo "   The dashboard will be available at: http://localhost:3000/dashboard"
echo ""
echo "   Default login password: 123password456"
echo ""
echo "   Press Ctrl+C to stop the server"
echo ""

# Start the frontend server
npm run dev:frontend
