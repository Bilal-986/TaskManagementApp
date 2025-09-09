#!/bin/bash

echo "🚀 Starting Task Management Application..."

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check if Python is installed
if ! command_exists python3; then
    echo "❌ Python 3 is not installed. Please install Python 3.10+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Backend setup
echo "🔧 Setting up backend..."
cd backend

# Check if virtual environment exists
if [ ! -d "backend_env" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv backend_env
fi

# Activate virtual environment
echo "🔌 Activating virtual environment..."
source backend_env/bin/activate

# Install dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

# Run migrations
echo "🗄️ Running database migrations..."
python3 manage.py makemigrations
python3 manage.py migrate

# Setup test data
echo "📊 Setting up test data..."
python3 manage.py setup_test_data

# Start backend server in background
echo "🚀 Starting Django backend server..."
python3 manage.py runserver 0.0.0.0:8000 &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Frontend setup
echo "🔧 Setting up frontend..."
cd ../frontend

# Install dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Start frontend server
echo "🚀 Starting React frontend server..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 Task Management Application is starting!"
echo ""
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend API: http://localhost:8000"
echo "⚙️ Django Admin: http://localhost:8000/admin"
echo ""
echo "👥 Demo Accounts:"
echo "   Admin: admin / admin123"
echo "   Manager: manager / manager123"
echo "   Employee1: employee1 / employee123"
echo "   Employee2: employee2 / employee123"
echo "   Employee3: employee3 / employee123"
echo "   Viewer: viewer / viewer123"
echo ""
echo "Press Ctrl+C to stop both servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait 