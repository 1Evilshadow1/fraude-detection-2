#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACK_DIR="$ROOT_DIR/Back"
FRONT_DIR="$ROOT_DIR/Front/fraude-detection-front"

# Start the MySQL database container if it exists and is stopped.
if docker inspect fraud-db >/dev/null 2>&1; then
  if [ "$(docker inspect -f '{{.State.Running}}' fraud-db)" != "true" ]; then
    echo "Starting MySQL container..."
    docker start fraud-db >/dev/null
  else
    echo "MySQL is already running."
  fi
else
  echo "Error: Docker container 'fraud-db' was not found."
  exit 1
fi

# Avoid starting duplicate services when they are already listening.
start_service() {
  local name="$1"
  local port="$2"
  shift 2

  if ss -ltn "sport = :$port" 2>/dev/null | grep -q LISTEN; then
    echo "$name is already running on port $port."
  else
    echo "Starting $name on port $port..."
    "$@" >"/tmp/examguard-${name,,}.log" 2>&1 &
  fi
}

start_service "Flask" 5000 bash -c "cd '$BACK_DIR' && if [ -f .venv/bin/activate ]; then source .venv/bin/activate; fi; exec python3 flask_service.py"
start_service "Backend" 8084 bash -c "cd '$BACK_DIR' && exec ./mvnw spring-boot:run"
start_service "Frontend" 3000 bash -c "cd '$FRONT_DIR' && export REACT_APP_API_URL=http://localhost:8084; exec npm start"

echo
echo "ExamGuard is starting. Open http://localhost:3000"
echo "Logs: /tmp/examguard-flask.log, /tmp/examguard-backend.log, /tmp/examguard-frontend.log"
echo "Press Ctrl+C to stop this script (the database container remains running)."

# Keep the script attached so background services continue under this session.
wait
