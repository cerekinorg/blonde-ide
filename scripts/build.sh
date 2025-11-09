#!/bin/bash
# Build BlondE IDE from VS Code fork

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

echo "🔨 Building BlondE IDE..."

# Ensure VS Code is set up
if [ ! -d "vscode" ]; then
    echo "❌ VS Code not found. Run ./setup-vscode.sh first"
    exit 1
fi

# Build extension first
echo "📦 Building BlondE AI extension..."
cd extensions/blonde-ai
npm install
npm run compile
cd ../..

# Build VS Code
echo "🏗️  Building VS Code..."
cd vscode

# Determine platform
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    PLATFORM="linux-x64"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    PLATFORM="darwin-x64"
else
    PLATFORM="win32-x64"
fi

# Production build
echo "Building for platform: $PLATFORM"
yarn gulp vscode-$PLATFORM

# Copy built files to dist
cd ..
mkdir -p dist

if [[ "$PLATFORM" == "linux-x64" ]]; then
    cp -r vscode/.build/linux/code-oss-x64 dist/BlondE-IDE-linux-x64
    echo "✅ Build complete: dist/BlondE-IDE-linux-x64"
elif [[ "$PLATFORM" == "darwin-x64" ]]; then
    cp -r vscode/.build/darwin/VSCode-darwin-x64 dist/BlondE-IDE-darwin-x64
    echo "✅ Build complete: dist/BlondE-IDE-darwin-x64"
else
    cp -r vscode/.build/win32/VSCode-win32-x64 dist/BlondE-IDE-win32-x64
    echo "✅ Build complete: dist/BlondE-IDE-win32-x64"
fi

echo ""
echo "🎉 BlondE IDE build complete!"
echo "To run: cd dist/BlondE-IDE-$PLATFORM && ./blonde-ide"
