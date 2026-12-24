#!/bin/bash
# Starts the whole app locally: databases, API with live editing (8000), website (5173).
# Ctrl+C stops the app; the databases keep running (stop them: docker compose stop).
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/node22/bin:$PATH"
docker compose up -d --wait || { echo "Is Docker Desktop open?"; exit 1; }
trap 'kill $(jobs -p) 2>/dev/null' EXIT
trap 'exit 130' INT TERM
(cd server && PORT=8000 exec node --watch server.js) &
(cd Client && exec node node_modules/vite/bin/vite.js --port 5173 --strictPort) &
wait
