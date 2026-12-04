
#!/bin/bash

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Stopping TeamFlow..."

if [ -f "$ROOT_DIR/backend.pid" ]; then
    kill "$(cat "$ROOT_DIR/backend.pid")" 2>/dev/null
    rm -f "$ROOT_DIR/backend.pid"
fi

if [ -f "$ROOT_DIR/frontend.pid" ]; then
    kill "$(cat "$ROOT_DIR/frontend.pid")" 2>/dev/null
    rm -f "$ROOT_DIR/frontend.pid"
fi

echo "TeamFlow stopped."
