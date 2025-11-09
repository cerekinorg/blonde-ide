#!/bin/bash
# Run BlondE IDE in development mode

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

# Ensure VS Code is set up
if [ ! -d "vscode" ]; then
    echo "❌ VS Code not found. Run ./setup-vscode.sh first"
    exit 1
fi

# Build extension
echo "📦 Building extension..."
cd extensions/blonde-ai
npm run compile
cd ../..

# Start VS Code in watch mode
echo "🚀 Starting BlondE IDE in development mode..."
echo "Press Ctrl+C to stop"
echo ""

cd vscode

# Run in development mode
yarn watch &
WATCH_PID=$!

# Wait a bit for compilation
sleep 3

# Launch development instance
./scripts/code.sh --extensionDevelopmentPath="$PROJECT_ROOT/extensions/blonde-ai"

# Cleanup on exit
trap "kill $WATCH_PID 2>/dev/null" EXIT

wait
