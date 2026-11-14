#!/usr/bin/env bash
# ==============================================================================
# Smart Mobile Medical-Waste Collection System - Quick Demo Runner
# ==============================================================================
set -e

echo "=========================================================="
echo "  Smart Mobile Medical-Waste System - One-Click Launcher"
echo "=========================================================="

# Check if Docker is available
if command -v docker &> /dev/null && docker info &> /dev/null; then
    echo "[+] Docker detected. Launching Backend, Mosquitto & DB containers..."
    docker compose up -d
    echo ""
    echo "[+] Services running:"
    echo "    - Web Dashboard: http://localhost:8000/dashboard"
    echo "    - API Docs (Swagger): http://localhost:8000/api/v1/docs"
    echo "    - MQTT Broker: localhost:1883"
    echo ""
    echo "[+] Starting Robot Device Simulator..."
    python3 simulator/device_simulator.py
else
    echo "[*] Running in local native Python mode..."
    echo "[1] Ensure Mosquitto MQTT broker is running (e.g. mosquitto -v)"
    echo "[2] Starting FastAPI backend on http://localhost:8000..."
    
    # Check if virtualenv exists
    if [ ! -d "backend/venv" ]; then
        echo "[*] Creating Python virtual environment in backend/venv..."
        python3 -m venv backend/venv
        backend/venv/bin/pip install --upgrade pip
        backend/venv/bin/pip install -r backend/requirements.txt
    fi

    echo "[+] Starting Backend service in background..."
    backend/venv/bin/uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 &
    BACKEND_PID=$!

    sleep 2
    echo ""
    echo "[+] Backend running on http://localhost:8000/dashboard (PID: $BACKEND_PID)"
    echo "[+] Launching Robot Device Simulator..."
    
    # Run simulator with default scenario
    python3 simulator/device_simulator.py || true

    # Cleanup backend on exit
    kill $BACKEND_PID || true
fi

