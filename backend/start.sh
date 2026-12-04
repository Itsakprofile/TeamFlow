
#!/bin/bash

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Starting TeamFlow Backend..."

cd "$ROOT_DIR/backend"
python -m uvicorn main:app --reload > "$ROOT_DIR/backend.log" 2>&1 &
echo $! > "$ROOT_DIR/backend.pid"

echo "Starting TeamFlow Frontend..."

cd "$ROOT_DIR/frontend"
npm run dev > "$ROOT_DIR/frontend.log" 2>&1 &
echo $! > "$ROOT_DIR/frontend.pid"

echo "TeamFlow started successfully!"
