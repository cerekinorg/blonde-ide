# BlondE IDE (VS Code Fork)

**Full-featured IDE with deep AI integration** - Prototype v0.1.0

All VS Code features + BlondE AI superpowers

---

## ✨ Features

- 🎨 **Complete IDE** - Debugging, extensions, Git, terminal
- 🤖 **AI Chat Panel** - Side-by-side coding with AI assistant
- ⚡ **Inline AI Editing** - Ctrl+K for instant AI-powered code edits
- 🧠 **Agentic Mode** - Multi-step autonomous task execution
- 💡 **Smart Code Actions** - Explain, fix, and refactor with AI
- 🔧 **Context-Aware** - AI understands your current code context
- 🌐 **Offline Support** - Works with local models (Ollama)
- 🔌 **Extension Ecosystem** - All VS Code extensions compatible

---

## 🚀 Quick Start for Testers

**Read this first:** [TESTER_GUIDE.md](./TESTER_GUIDE.md)

### Step 1: Setup (10 minutes)

```bash
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Run setup script (downloads VS Code, installs dependencies)
./setup-vscode.sh
```

### Step 2: Start AI Server

```bash
# In a separate terminal
cd ../blonde-server
pip install -e .
python server.py --mode daemon --port 9669
```

### Step 3: Launch BlondE IDE

```bash
# Back in blonde-ide directory
./scripts/dev.sh
```

BlondE IDE will launch in development mode!

---

## 📋 System Requirements

### Minimum
- **OS:** Linux (Ubuntu 20.04+), macOS (10.15+), Windows 10+
- **RAM:** 8GB
- **Disk:** 5GB free space
- **Node.js:** v18+ or v20+
- **Python:** 3.10+

### Recommended
- **RAM:** 16GB
- **CPU:** Multi-core processor
- **SSD:** For faster builds

---

## 🏗️ Build from Source

See [BUILD_INSTRUCTIONS.md](./BUILD_INSTRUCTIONS.md) for detailed build guide.

### Quick Build

```bash
# Full production build
./scripts/build.sh

# Output: dist/BlondE-IDE-<platform>/
```

### Development Build

```bash
# Fast iteration (30 seconds)
./scripts/dev.sh

# Rebuilds automatically on file changes
```

## Quick Start

1. **Open BlondE IDE**
2. **Start AI Chat**: Click BlondE icon in sidebar or `Ctrl+Shift+B`
3. **Inline Edit**: Select code, press `Ctrl+K`, type instruction
4. **Agentic Mode**: `Ctrl+Shift+P` → "BlondE: Start Agentic Task"

## Keyboard Shortcuts

### AI Features

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+B` | Toggle AI chat panel |
| `Ctrl+K` | Inline AI edit |
| `Ctrl+Shift+K` | AI code actions |
| `Ctrl+Alt+/` | Explain selection |
| `Ctrl+Alt+F` | Fix code |
| `Ctrl+Alt+R` | Refactor |
| `Ctrl+Alt+A` | Start agentic task |

### Standard VS Code

All VS Code shortcuts work as normal.

## Configuration

### Settings

Open Settings (`Ctrl+,`) and search for "BlondE":

```json
{
  "blonde.ai.model": "gpt-4",
  "blonde.ai.provider": "openai",
  "blonde.ai.offline": false,
  "blonde.ai.autoComplete": true,
  "blonde.server.port": 9669,
  "blonde.server.autoStart": true,
  "blonde.ui.chatPanel": "right",
  "blonde.agentic.enabled": true,
  "blonde.agentic.confirmBeforeExecute": true
}
```

### API Keys

Set via Settings or command palette:
- `BlondE: Configure OpenAI Key`
- `BlondE: Configure Anthropic Key`

Keys are stored securely in system keychain.

## Architecture

```
BlondE IDE
├── VS Code Core (forked)
│   ├── Monaco Editor
│   ├── Extension Host
│   ├── Terminal
│   └── Debugger
│
└── BlondE Extension (built-in)
    ├── AI Chat Panel
    ├── Inline Provider
    ├── Code Actions
    ├── Agentic View
    └── RPC Client → BlondE Server
```

## Comparison with VS Code

| Feature | VS Code | BlondE IDE |
|---------|---------|-----------|
| Base editor | ✅ | ✅ |
| Extensions | ✅ | ✅ |
| Debugging | ✅ | ✅ |
| **AI Chat** | ❌ | ✅ |
| **Inline AI Edit** | ❌ | ✅ |
| **Agentic Mode** | ❌ | ✅ |
| **Offline AI** | ❌ | ✅ |
| Size | ~150MB | ~160MB |

## Development

### Project Structure

```
blonde-ide/
├── vscode/              # VS Code fork (submodule)
├── extensions/
│   └── blonde-ai/       # Built-in AI extension
│       ├── src/
│       │   ├── extension.ts
│       │   ├── chatPanel.ts
│       │   ├── inlineProvider.ts
│       │   └── agenticView.ts
│       └── package.json
└── scripts/
    ├── build.sh
    └── package.sh
```

### Building

```bash
# Development build
npm run watch

# Production build
npm run build

# Package for distribution
npm run package
```

### Debugging

1. Open BlondE IDE source in BlondE IDE
2. Press `F5` to launch Extension Development Host
3. Test your changes

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md)

## License

MIT License (VS Code core is MIT licensed)

## Credits

Built on [VS Code](https://github.com/microsoft/vscode) by Microsoft.
# blonde-ide
