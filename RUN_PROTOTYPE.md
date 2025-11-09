# 🚀 Run BlondE IDE Prototype - Quick Reference

**3 simple steps to run the prototype**

---

## Step 1: Setup (First time only - 15 minutes)

```bash
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Run setup script
./setup-vscode.sh
```

This will:
- Clone VS Code
- Install all dependencies
- Link the BlondE AI extension
- Apply branding patches

**☕ Grab coffee - this takes 10-15 minutes**

---

## Step 2: Start AI Server

**Open a new terminal** and keep it running:

```bash
cd /home/amar/Cerekin/blond_ide/blonde-server

# Install server (first time only)
pip install -e .

# TODO BEFORE RUNNING:
# Edit server.py line 18 to point to your BlondE CLI path
# Add WebSocket support (see INTEGRATION_GUIDE.md)

# Start server
python server.py --mode daemon --port 9669
```

**Keep this terminal open!**

---

## Step 3: Launch BlondE IDE

**In the original terminal:**

```bash
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Launch development IDE
./scripts/dev.sh
```

**BlondE IDE will open in 30-60 seconds!**

---

## ✅ Verify It's Working

1. **Look for BlondE icon** in left sidebar (robot icon)
2. **Click the icon** or press `Ctrl+Shift+B`
3. **Chat panel opens** on the right
4. **Status bar** shows "BlondE AI" in bottom-right

---

## 🎮 Try These Features

### AI Chat
- Click BlondE icon in sidebar
- Type: "Hello, can you help me write a function?"
- AI should respond (if server is integrated)

### Inline Edit
1. Open any code file
2. Select some code
3. Press `Ctrl+K`
4. Type: "Add comments"
5. Accept or reject the changes

### Code Actions
1. Select code
2. Right-click
3. Look for "🤖 BlondE: Explain this code"

### Keyboard Shortcuts
- `Ctrl+Shift+B` - Open chat
- `Ctrl+K` - Inline edit
- `Ctrl+Alt+/` - Explain code
- `Ctrl+Alt+F` - Fix code
- `Ctrl+Alt+R` - Refactor code
- `Ctrl+Alt+A` - Start agentic task

---

## 🐛 Troubleshooting

### IDE won't start
```bash
# Check Node.js version
node --version  # Should be v18 or v20

# Re-run setup
./setup-vscode.sh
```

### Server connection failed
```bash
# Check if server is running
ps aux | grep server.py

# Restart server
cd ../blonde-server
python server.py --mode daemon --port 9669
```

### Extension not showing
```bash
# Rebuild extension
cd extensions/blonde-ai
npm run compile
cd ../..

# Restart IDE
./scripts/dev.sh
```

### Check logs
```bash
# Server logs
tail -f /tmp/blonde-server.log

# IDE logs
# In IDE: Help → Toggle Developer Tools → Console
```

---

## 📊 What Works Now

✅ **UI/Interface:**
- IDE launches
- Chat panel displays
- Settings accessible
- Keyboard shortcuts
- Icons and branding

✅ **Client Logic:**
- Connection to server
- Request/response handling
- Error handling
- Context gathering
- Diff previews

⚠️ **AI Features (need server integration):**
- Chat responses
- Code editing
- Explanations
- Agentic tasks

---

## 🔧 Server Integration Required

For AI features to work, you need to:

1. **Update BlondE CLI path** in `blonde-server/server.py` line 18:
   ```python
   sys.path.insert(0, "/path/to/your/BlondE-cli")
   ```

2. **Add WebSocket support** (see `INTEGRATION_GUIDE.md`):
   ```bash
   pip install websockets
   # Then add WebSocket handler to server.py
   ```

3. **Connect RPC methods** to your BlondE CLI functions

**Estimated time:** 2-3 hours

---

## 📝 For Testers

Send testers:
1. **TESTER_GUIDE.md** - Complete testing instructions
2. **This file (RUN_PROTOTYPE.md)** - Quick reference
3. **Access to server** - Or instructions to run it

---

## 🆘 Need Help?

1. Read **TESTER_GUIDE.md** for detailed instructions
2. Read **INTEGRATION_GUIDE.md** for server setup
3. Read **BUILD_INSTRUCTIONS.md** for build issues
4. Email: amarbavi12345@gmail.com

---

## 🎯 Quick Command Reference

```bash
# Setup (first time)
./setup-vscode.sh

# Start server (separate terminal)
cd ../blonde-server && python server.py --mode daemon --port 9669

# Run IDE (development mode)
./scripts/dev.sh

# Build for production
./scripts/build.sh

# Rebuild extension only
cd extensions/blonde-ai && npm run compile

# Check logs
tail -f /tmp/blonde-server.log
```

---

**That's it! You're ready to test BlondE IDE! 🎉**
