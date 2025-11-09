# BlondE IDE - Tester Guide

**Welcome to BlondE IDE Testing!** 🎉

This guide will help you set up and test the BlondE IDE prototype.

---

## 🎯 What You're Testing

BlondE IDE is a **VS Code fork with built-in AI capabilities**:
- 🤖 **AI Chat** - Side-by-side coding with AI assistant
- ✏️ **Inline AI Editing** - Edit code with natural language instructions
- 🔧 **Code Actions** - Explain, fix, and refactor code with AI
- 🧠 **Agentic Mode** - Multi-step autonomous task execution
- 💡 **Smart Suggestions** - Context-aware AI assistance

---

## 📋 Prerequisites

### Required Software

1. **Node.js & npm** (v18 or higher)
   ```bash
   node --version  # Should be v18+
   npm --version
   ```

2. **Python 3.10+** (for AI server)
   ```bash
   python3 --version  # Should be 3.10+
   ```

3. **Git**
   ```bash
   git --version
   ```

4. **Yarn** (package manager)
   ```bash
   npm install -g yarn
   ```

5. **Build Tools** (Linux/macOS)
   ```bash
   # Linux (Debian/Ubuntu)
   sudo apt-get install build-essential

   # macOS
   xcode-select --install
   ```

### Optional (for offline AI)

- **Ollama** - For local AI models
  ```bash
  curl -fsSL https://ollama.ai/install.sh | sh
  ollama pull codellama  # Download a coding model
  ```

---

## 🚀 Quick Start (30 seconds)

### Step 1: Set Up BlondE IDE

```bash
# Navigate to blonde-ide directory
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Run setup (clones VS Code, installs dependencies)
chmod +x setup-vscode.sh
./setup-vscode.sh
```

This will take **5-10 minutes** (downloads VS Code and dependencies).

### Step 2: Start the AI Server

Open a **separate terminal**:

```bash
cd /home/amar/Cerekin/blond_ide/blonde-server

# Install server
pip install -e .

# Start server
python server.py --mode daemon --port 9669 --log-level info
```

Keep this terminal **open** while testing.

### Step 3: Run BlondE IDE

Back in the first terminal:

```bash
cd /home/amar/Cerekin/blond_ide/blonde-ide

# Start development version
chmod +x scripts/dev.sh
./scripts/dev.sh
```

BlondE IDE will launch in a few seconds!

---

## 🧪 Testing Checklist

### ✅ Basic Functionality

- [ ] **IDE Launches** - BlondE IDE opens without errors
- [ ] **BlondE Icon** - See the BlondE AI icon in the sidebar (robot icon)
- [ ] **Status Bar** - See "BlondE AI" in the bottom-right status bar

### ✅ AI Chat Panel

1. **Open Chat**
   - Click the BlondE icon in sidebar, OR
   - Press `Ctrl+Shift+B` (Mac: `Cmd+Shift+B`)

2. **Test Chat**
   - [ ] Chat panel opens on the right
   - [ ] Type "Hello, can you help me?" and press Send
   - [ ] AI responds within a few seconds
   - [ ] Chat history persists

3. **Context Awareness**
   - [ ] Open a code file
   - [ ] Select some code
   - [ ] Ask "What does this code do?"
   - [ ] AI explains the selected code

### ✅ Inline AI Editing

1. **Test Inline Edit**
   - [ ] Open a JavaScript/Python file
   - [ ] Select a function or code block
   - [ ] Press `Ctrl+K` (Mac: `Cmd+K`)
   - [ ] Enter instruction: "Add error handling"
   - [ ] AI shows diff preview
   - [ ] Accept or reject changes

2. **Example Test**
   ```javascript
   // Select this function:
   function divide(a, b) {
       return a / b;
   }
   
   // Press Ctrl+K, type: "Add error handling for division by zero"
   // Expected: AI adds try-catch or if statement
   ```

### ✅ Code Actions

1. **Explain Code**
   - [ ] Select any code
   - [ ] Right-click → "🤖 BlondE: Explain this code"
   - [ ] Explanation appears in Output panel

2. **Fix Code**
   - [ ] Write buggy code (e.g., syntax error)
   - [ ] Right-click → "🤖 BlondE: Fix this issue"
   - [ ] Code is fixed automatically

3. **Refactor Code**
   - [ ] Select a function
   - [ ] Press `Ctrl+Alt+R` (Mac: `Cmd+Alt+R`)
   - [ ] Code is refactored (improved)

### ✅ Agentic Mode

1. **Start Agentic Task**
   - [ ] Press `Ctrl+Alt+A` (Mac: `Cmd+Alt+A`)
   - [ ] Enter task: "Create a simple calculator function"
   - [ ] AI shows execution plan
   - [ ] Confirm execution
   - [ ] Watch AI execute steps in "Agentic Tasks" view

### ✅ Configuration

1. **Settings**
   - [ ] Open Settings (`Ctrl+,`)
   - [ ] Search for "BlondE"
   - [ ] See BlondE configuration options
   - [ ] Change AI model (if desired)

2. **API Keys** (if using online models)
   - [ ] `Ctrl+Shift+P` → "BlondE: Configure OpenAI Key"
   - [ ] Enter API key
   - [ ] Key is saved securely

---

## 🐛 Known Issues & Workarounds

### Issue 1: Server Connection Failed

**Symptom:** "Failed to connect to BlondE server"

**Fix:**
```bash
# Check if server is running
ps aux | grep "python.*server.py"

# If not, start it:
cd /home/amar/Cerekin/blond_ide/blonde-server
python server.py --mode daemon --port 9669
```

### Issue 2: Extension Not Loading

**Symptom:** BlondE icon missing from sidebar

**Fix:**
```bash
# Rebuild extension
cd /home/amar/Cerekin/blond_ide/blonde-ide/extensions/blonde-ai
npm install
npm run compile

# Restart BlondE IDE
```

### Issue 3: AI Responses Are Slow

**Symptom:** Chat takes >10 seconds to respond

**Possible Causes:**
- Using online API without key
- Server not fully integrated with BlondE-cli
- Network issues

**Fix:**
- Use offline mode (Ollama)
- Check server logs for errors

### Issue 4: Build Fails

**Symptom:** `./setup-vscode.sh` fails

**Fix:**
```bash
# Ensure you have all dependencies
node --version  # v18+
yarn --version
python3 --version  # 3.10+

# Clear and retry
rm -rf vscode
./setup-vscode.sh
```

---

## 📊 What to Report

Please test each feature and report:

### For Each Feature:
1. ✅ **Working** - Feature works as expected
2. ⚠️ **Partially Working** - Works but has issues
3. ❌ **Broken** - Doesn't work at all

### Information to Include:
- **OS:** Linux / macOS / Windows
- **Node Version:** `node --version`
- **Python Version:** `python3 --version`
- **Error Messages:** Copy full error from terminal
- **Screenshots:** If UI issues
- **Steps to Reproduce:** How to trigger the bug

### Report Template:

```markdown
## Feature: [AI Chat / Inline Edit / Code Actions / Agentic]

**Status:** ✅ / ⚠️ / ❌

**What Happened:**
[Describe what happened]

**Expected:**
[What should have happened]

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Error occurred]

**Environment:**
- OS: [Linux/macOS/Windows]
- Node: [version]
- Python: [version]

**Error Log:**
```
[Paste error here]
```

**Screenshots:**
[Attach if relevant]
```

---

## 🎯 Testing Priorities

### High Priority (Test First)
1. ✅ IDE launches successfully
2. ✅ AI Chat works
3. ✅ Inline editing works
4. ✅ Server connection stable

### Medium Priority
5. ✅ Code actions (explain/fix/refactor)
6. ✅ Agentic mode
7. ✅ Configuration/settings
8. ✅ Keyboard shortcuts

### Low Priority (Nice to Have)
9. ✅ UI polish
10. ✅ Performance (speed/memory)
11. ✅ Edge cases

---

## 💡 Tips for Effective Testing

### 1. Test Real Scenarios
Don't just test with dummy code. Use:
- Your actual projects
- Real bugs you encounter
- Complex refactoring tasks

### 2. Try to Break It
- Send very long messages to chat
- Edit very large files
- Rapid-fire commands
- Disconnect server mid-operation

### 3. Compare with Expectations
Think about:
- Is it faster than manual coding?
- Are AI suggestions useful?
- Would you actually use this?

### 4. Test Different Languages
Try with:
- JavaScript/TypeScript
- Python
- Java/C++
- HTML/CSS

---

## 🚑 Emergency Contact

If you encounter critical issues:

1. **Check Logs:**
   ```bash
   # Server logs
   tail -f /tmp/blonde-server.log
   
   # VS Code logs
   # Help → Toggle Developer Tools → Console
   ```

2. **Kill Everything and Restart:**
   ```bash
   # Kill server
   pkill -f "python.*server.py"
   
   # Kill IDE
   pkill -f blonde-ide
   
   # Restart
   cd /home/amar/Cerekin/blond_ide/blonde-server
   python server.py --mode daemon &
   
   cd /home/amar/Cerekin/blond_ide/blonde-ide
   ./scripts/dev.sh
   ```

---

## 📹 Video Tutorial

(Coming soon - we'll create a quick video walkthrough)

---

## ✅ Testing Complete!

When you finish testing:

1. Fill out the testing report
2. Note your top 3 favorite features
3. Note your top 3 pain points
4. Share any feature suggestions

---

**Thank you for testing BlondE IDE!** 🎉

Your feedback will help us build the best AI-powered IDE for developers.

**Questions?** Contact: amarbavi12345@gmail.com
