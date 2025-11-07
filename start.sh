#!/bin/bash

# Ghar Mitra - Startup Script
# This script helps you set up and run the application

echo "🚀 Ghar Mitra - PG Management System"
echo "===================================="
echo ""

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating .env file from .env.example..."
    cp backend/.env.example backend/.env 2>/dev/null || echo "PORT=5000
NODE_ENV=development
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=7d" > backend/.env
    echo "✅ .env file created!"
    echo ""
fi

# Check if node_modules exist
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
    echo "✅ Backend dependencies installed!"
    echo ""
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
    echo "✅ Frontend dependencies installed!"
    echo ""
fi

echo "🎯 Starting the application..."
echo "   Backend will serve frontend on: http://localhost:5000"
echo "   API endpoints: http://localhost:5000/api/*"
echo ""
echo "Press Ctrl+C to stop"
echo ""

cd backend && npm run dev

