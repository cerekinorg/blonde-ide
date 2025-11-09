# BlondE IDE - Build Instructions

Complete guide to building BlondE IDE from source.

---

## 🎯 What Gets Built

A **complete VS Code fork** with:
- VS Code base (~150MB)
- BlondE AI extension (built-in)
- Custom branding
- AI server integration

---

## 📋 System Requirements

### Hardware
- **RAM:** 8GB minimum (16GB recommended)
- **Disk:** 5GB free space
- **CPU:** Multi-core processor recommended

### Software
- **OS:** Linux (Ubuntu 20.04+), macOS (10.15+), or Windows 10+
- **Node.js:** v18.x or v20.x
- **Python:** 3.10 or higher
- **Git:** 2.x
- **Yarn:** Latest

---

## 🚀 Step-by-Step Build Process

### 1. Install System Dependencies

#### Linux (Ubuntu/Debian)
```bash
# Essential build tools
sudo apt-get update
sudo apt-get install -y \
  build-essential \
  pkg-config \
  libx11-dev \
  libxkbfile-dev \
  libsecret-1-dev \
  libnotify-dev \
  libasound2-dev \
  libcups2-dev \
  libxtst-dev \
  libxrandr-dev \
  libgbm-dev \
  libgtk-3-dev \
  libnss3-dev

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Yarn
npm install -g yarn

# Install Python 3.10+
sudo apt-get install -y python3 python3-pip
```

#### macOS
```bash
# Install Xcode Command Line Tools
xcode-select --install

# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node@20

# Install Yarn
npm install -g yarn

# Python should be pre-installed, but upgrade if needed
brew install python@3.11
```

#### Windows
```powershell
# Install via Chocolatey
choco install nodejs-lts python git -y
npm install -g yarn

# Or download installers:
# - Node.js: https://nodejs.org/
# - Python: https://python.org/
# - Git: https://git-scm.com/
```

### 2. Clone and Setup

```bash
# Navigate to blonde-ide directory
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Make scripts executable
chmod +x setup-vscode.sh
chmod +x scripts/*.sh

# Run initial setup (downloads VS Code, installs deps)
./setup-vscode.sh
```

**Time:** 10-15 minutes (downloads ~500MB)

### 3. Build Extension

```bash
cd extensions/blonde-ai

# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Verify build
ls -la out/
# Should see: extension.js, client.js, etc.
```

### 4. Build VS Code (Full Build)

```bash
cd ../../vscode

# Install VS Code dependencies (if not done)
yarn install

# Build for your platform
# Linux:
yarn gulp vscode-linux-x64

# macOS:
yarn gulp vscode-darwin-x64

# Windows:
yarn gulp vscode-win32-x64
```

**Time:** 20-30 minutes

### 5. Package BlondE IDE

```bash
cd ..

# Run build script
./scripts/build.sh
```

This creates: `dist/BlondE-IDE-<platform>/`

---

## 🏃 Quick Development Build

For faster iteration during development:

```bash
# One-command dev build
./scripts/dev.sh
```

This:
1. Compiles extension
2. Starts VS Code in watch mode
3. Launches development instance
4. Auto-recompiles on changes

**Time:** 30 seconds

---

## 🧪 Testing the Build

### Option 1: Development Mode (Recommended)

```bash
# Terminal 1: Start AI server
cd ../blonde-server
python server.py --mode daemon --port 9669

# Terminal 2: Run dev IDE
cd ../blonde-ide
./scripts/dev.sh
```

### Option 2: Production Build

```bash
# After running ./scripts/build.sh
cd dist/BlondE-IDE-linux-x64
./blonde-ide
```

---

## 🔧 Build Configuration

### Environment Variables

Create `.env` in project root:

```bash
# VS Code version to use
VSCODE_VERSION=1.85.0

# Build options
BUILD_TYPE=production  # or 'development'
ENABLE_TELEMETRY=false

# Extension settings
BLONDE_SERVER_HOST=localhost
BLONDE_SERVER_PORT=9669
```

### Custom Build Flags

Edit `scripts/build.sh`:

```bash
# Optimize for size
yarn gulp vscode-linux-x64 --min

# Enable source maps
yarn gulp vscode-linux-x64 --sourceMaps

# Skip tests
yarn gulp vscode-linux-x64 --skip-tests
```

---

## 📦 Distribution

### Create Installer (Linux)

```bash
# Using AppImage
cd dist/BlondE-IDE-linux-x64
appimagetool . BlondE-IDE-x86_64.AppImage

# Using Debian package
dpkg-deb --build BlondE-IDE-linux-x64 blonde-ide_0.1.0_amd64.deb
```

### Create DMG (macOS)

```bash
cd dist
hdiutil create -volname "BlondE IDE" -srcfolder BlondE-IDE-darwin-x64 -ov blonde-ide.dmg
```

### Create Installer (Windows)

```powershell
# Using Inno Setup or NSIS
# See: vscode/build/win32/
```

---

## 🐛 Troubleshooting

### Build Fails: "gyp ERR!"

**Cause:** Missing system dependencies

**Fix:**
```bash
# Linux
sudo apt-get install -y python3-dev build-essential

# Rebuild node modules
cd vscode
yarn install --force
```

### Build Fails: "Out of memory"

**Cause:** Not enough RAM

**Fix:**
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=8192"
yarn gulp vscode-linux-x64
```

### Extension Not Loading

**Cause:** Extension not linked properly

**Fix:**
```bash
# Re-link extension
cd extensions/blonde-ai
npm run compile

# Verify link
ls -la ../vscode/extensions/blonde-ai
```

### VS Code Won't Start

**Cause:** Missing shared libraries

**Fix:**
```bash
# Linux: Check dependencies
ldd dist/BlondE-IDE-linux-x64/blonde-ide

# Install missing libs
sudo apt-get install -y libxss1 libgconf-2-4
```

---

## 🚀 Continuous Integration

### GitHub Actions Example

```yaml
name: Build BlondE IDE

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
        with:
          submodules: recursive
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: |
          sudo apt-get update
          sudo apt-get install -y build-essential libx11-dev
      
      - name: Build
        run: |
          ./setup-vscode.sh
          ./scripts/build.sh
      
      - name: Upload artifact
        uses: actions/upload-artifact@v3
        with:
          name: blonde-ide-linux
          path: dist/BlondE-IDE-linux-x64
```

---

## 📊 Build Performance

### Typical Build Times

| Step | Time (First) | Time (Incremental) |
|------|-------------|-------------------|
| Setup | 10-15 min | - |
| Extension compile | 30 sec | 5 sec |
| VS Code build | 20-30 min | 5-10 min |
| Total | ~40 min | ~10 min |

### Optimization Tips

1. **Use SSD** - 3x faster than HDD
2. **More RAM** - Prevents swapping
3. **Skip tests** - Saves ~5 minutes
4. **Parallel builds** - Use `-j` flag
5. **Cache node_modules** - Reuse dependencies

---

## 🔄 Updating the Build

### Update VS Code Base

```bash
cd vscode
git fetch upstream
git checkout release/1.86  # Newer version
yarn install
```

### Update Extension

```bash
cd extensions/blonde-ai
npm update
npm run compile
```

### Rebuild

```bash
./scripts/build.sh
```

---

## 📝 Build Logs

Logs are saved to:
- **Setup:** `setup-vscode.log`
- **Build:** `build.log`
- **Extension:** `extensions/blonde-ai/out/extension.log`

View errors:
```bash
tail -f build.log | grep ERROR
```

---

## ✅ Build Checklist

Before releasing:

- [ ] All dependencies installed
- [ ] VS Code fork cloned and updated
- [ ] Extension compiles without errors
- [ ] Full build completes successfully
- [ ] Dev mode launches correctly
- [ ] AI server connects
- [ ] All features tested
- [ ] No console errors
- [ ] Performance acceptable
- [ ] Installer created (if needed)

---

## 🆘 Getting Help

If build fails:

1. **Check logs** - Look for specific errors
2. **Clean build** - `rm -rf vscode node_modules`
3. **Update deps** - `yarn install --force`
4. **Check versions** - Node.js, Python, etc.
5. **Ask for help** - Include error logs

---

**Questions?** Contact: amarbavi12345@gmail.com
