#!/bin/bash
# Setup VS Code fork for BlondE IDE

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🎨 Setting up BlondE IDE (VS Code fork)..."

# Clone VS Code if not exists
if [ ! -d "vscode" ]; then
    echo "📦 Cloning VS Code..."
    git clone https://github.com/microsoft/vscode.git vscode
    cd vscode
    
    # Checkout stable version
    git checkout release/1.85
    
    echo "📦 Installing VS Code dependencies..."
    yarn install
    
    cd ..
else
    echo "✅ VS Code already cloned"
fi

# Link blonde-ai extension to VS Code extensions
echo "🔗 Linking BlondE AI extension..."
EXTENSIONS_DIR="vscode/extensions"

if [ ! -L "$EXTENSIONS_DIR/blonde-ai" ]; then
    ln -s "$(pwd)/extensions/blonde-ai" "$EXTENSIONS_DIR/blonde-ai"
    echo "✅ Extension linked"
else
    echo "✅ Extension already linked"
fi

# Install extension dependencies
echo "📦 Installing extension dependencies..."
cd extensions/blonde-ai
npm install
cd ../..

# Apply BlondE branding patches
echo "🎨 Applying BlondE branding..."
if [ -f "patches/product.json.patch" ]; then
    cd vscode
    git apply ../patches/product.json.patch 2>/dev/null || echo "⚠️  Patch already applied or failed"
    cd ..
fi

echo "✅ BlondE IDE setup complete!"
echo ""
echo "To build and run:"
echo "  cd vscode"
echo "  yarn watch    # Development mode"
echo "  OR"
echo "  ./scripts/code.sh    # Run development version"
