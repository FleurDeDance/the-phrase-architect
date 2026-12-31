#!/bin/bash
cd "$(dirname "$0")"
PORT=8086
echo "Starting The Phrase Architect at http://localhost:$PORT"
open "http://localhost:$PORT" 2>/dev/null || true
python3 -m http.server "$PORT"
