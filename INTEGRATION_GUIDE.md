# BlondE IDE ↔ AI Server Integration Guide

How to properly integrate the AI server with BlondE IDE.

---

## 🔌 Architecture Overview

```
┌─────────────────────────────────────┐
│         BlondE IDE                  │
│  (VS Code + blonde-ai extension)    │
│                                     │
│  ┌──────────────────────────────┐  │
│  │   WebSocket Client           │  │
│  │   (client.ts)                │  │
│  └──────────────────────────────┘  │
└──────────────┬──────────────────────┘
               │ WebSocket
               │ (ws://localhost:9669)
               │
┌──────────────▼──────────────────────┐
│      BlondE AI Server               │
│      (Python JSON-RPC)              │
│                                     │
│  ┌──────────────────────────────┐  │
│  │   RPC Handler                │  │
│  │   (server.py)                │  │
│  └──────────────────────────────┘  │
│                                     │
│  ┌──────────────────────────────┐  │
│  │   BlondE CLI                 │  │
│  │   (AI models, memory, etc)   │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

## 🔧 Server Setup

### 1. Update Server Path

The server needs to import your existing BlondE CLI. Edit `blonde-server/server.py`:

```python
# Line 18-20
# BEFORE:
sys.path.insert(0, str(Path(__file__).parent.parent / "BlondE-cli"))

# AFTER (use your actual path):
sys.path.insert(0, "/home/amar/Cerekin/BlondE-cli")
```

### 2. Implement AI Methods

The server has placeholder methods. Connect them to your BlondE CLI:

```python
# In server.py, update these methods:

async def handle_ai_chat(self, params: Dict[str, Any]) -> Dict[str, Any]:
    """Handle AI chat request"""
    message = params.get("message", "")
    context = params.get("context", "")
    
    # INTEGRATE WITH YOUR BLONDE CLI HERE
    from blonde_cli import chat  # Your actual import
    
    response = await chat(
        message=message,
        context=context,
        model=self.current_model
    )
    
    return {"message": response}

async def handle_ai_edit(self, params: Dict[str, Any]) -> Dict[str, Any]:
    """Handle AI edit request"""
    code = params.get("code", "")
    instruction = params.get("instruction", "")
    
    # INTEGRATE HERE
    from blonde_cli import edit_code
    
    edited = await edit_code(
        code=code,
        instruction=instruction,
        model=self.current_model
    )
    
    return {"edited_code": edited}
```

### 3. WebSocket Support

The current server uses TCP. For VS Code extension, we need WebSocket support.

Add WebSocket handler to `server.py`:

```python
import asyncio
import websockets
import json

class WebSocketHandler:
    """WebSocket wrapper for JSON-RPC"""
    
    def __init__(self, rpc_server):
        self.rpc_server = rpc_server
    
    async def handler(self, websocket, path):
        """Handle WebSocket connection"""
        logger.info(f"WebSocket client connected: {websocket.remote_address}")
        
        try:
            async for message in websocket:
                # Parse JSON-RPC request
                request = json.loads(message)
                
                # Handle request
                response = await self.rpc_server.handle_request(request)
                
                # Send response
                await websocket.send(json.dumps(response))
        
        except Exception as e:
            logger.error(f"WebSocket error: {e}")
        finally:
            logger.info("WebSocket client disconnected")

# In main():
if config.mode == "daemon":
    # Add WebSocket server
    ws_handler = WebSocketHandler(server)
    
    async def serve():
        async with websockets.serve(
            ws_handler.handler,
            config.host,
            config.port
        ):
            logger.info(f"WebSocket server started on {config.host}:{config.port}")
            await asyncio.Future()  # Run forever
    
    asyncio.run(serve())
```

### 4. Install WebSocket Dependency

```bash
cd blonde-server
pip install websockets
```

Update `pyproject.toml`:

```toml
dependencies = [
    "aiohttp>=3.8.0",
    "websockets>=11.0",  # Add this
]
```

---

## 🎨 IDE Configuration

### 1. Extension Settings

Users can configure the extension via VS Code settings:

```json
{
  "blonde.server.host": "localhost",
  "blonde.server.port": 9669,
  "blonde.server.autoStart": true,
  "blonde.ai.model": "gpt-4",
  "blonde.ai.provider": "openai"
}
```

### 2. API Key Management

API keys are stored securely using VS Code's Secret Storage API:

```typescript
// In extension.ts
async function getApiKey(provider: 'openai' | 'anthropic'): Promise<string | undefined> {
    const key = await context.secrets.get(`blonde.${provider}.key`);
    return key;
}

// Pass to server
const openaiKey = await getApiKey('openai');
// Send in RPC params
```

### 3. Server Auto-Start

The `ServerManager` class automatically starts the server:

```typescript
// In serverManager.ts
private findServerPath(): string | undefined {
    // Looks for server.py in:
    // 1. ../blonde-server/server.py
    // 2. blonde-server/server.py (if workspace is root)
    // 3. Custom path from settings
}
```

To use a custom server path, add to settings:

```json
{
  "blonde.server.path": "/custom/path/to/server.py"
}
```

---

## 📡 Communication Protocol

### Request Format

```json
{
  "jsonrpc": "2.0",
  "method": "ai/chat",
  "params": {
    "message": "Hello, can you help me?",
    "context": "def hello():\n    print('hi')"
  },
  "id": 1
}
```

### Response Format

```json
{
  "jsonrpc": "2.0",
  "result": {
    "message": "Sure! I can help you..."
  },
  "id": 1
}
```

### Error Format

```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": -32600,
    "message": "Invalid request",
    "data": {"details": "..."}
  },
  "id": 1
}
```

---

## 🔄 Supported RPC Methods

### AI Operations

| Method | Params | Returns |
|--------|--------|---------|
| `ai/chat` | `{message, context?}` | `{message}` |
| `ai/complete` | `{code, position}` | `{completion}` |
| `ai/edit` | `{code, instruction}` | `{edited_code}` |
| `ai/explain` | `{code}` | `{explanation}` |
| `ai/fix` | `{code}` | `{fixed_code}` |
| `ai/refactor` | `{code}` | `{refactored_code}` |

### Agentic Operations

| Method | Params | Returns |
|--------|--------|---------|
| `agent/plan` | `{task, context?}` | `{task_id, steps[]}` |
| `agent/execute` | `{task_id}` | `{status}` |
| `agent/status` | `{task_id}` | `{status, current_step}` |
| `agent/cancel` | `{task_id}` | `{success}` |

### Model Operations

| Method | Params | Returns |
|--------|--------|---------|
| `model/list` | `{}` | `{models[]}` |
| `model/select` | `{model}` | `{success}` |

---

## 🧪 Testing Integration

### Test 1: Server Connection

```bash
# Terminal 1: Start server
cd blonde-server
python server.py --mode daemon --port 9669 --log-level debug

# Terminal 2: Test with curl
echo '{"jsonrpc":"2.0","method":"model/list","params":{},"id":1}' | \
  websocat ws://localhost:9669
```

### Test 2: Chat Request

```bash
# Send chat message
cat <<EOF | websocat ws://localhost:9669
{
  "jsonrpc": "2.0",
  "method": "ai/chat",
  "params": {
    "message": "What is Python?"
  },
  "id": 1
}
EOF
```

### Test 3: From IDE

1. Open BlondE IDE
2. Open Developer Tools (`Help` → `Toggle Developer Tools`)
3. Go to Console
4. Check for connection logs:
   ```
   Connected to BlondE server
   ```

### Test 4: Full Workflow

```typescript
// In VS Code Debug Console (F12)
// Test the client directly

const client = new BlondEClient('localhost', 9669);
await client.connect();

const response = await client.chat('Hello!');
console.log(response);  // Should show AI response
```

---

## 🐛 Debugging

### Enable Debug Logging

**Server:**
```bash
python server.py --log-level debug
```

**IDE:**
```typescript
// In extension.ts, add:
console.log('[BlondE]', 'Debug message');

// View in: Help → Toggle Developer Tools → Console
```

### Common Issues

#### 1. Connection Refused

**Error:** `ECONNREFUSED localhost:9669`

**Check:**
```bash
# Is server running?
ps aux | grep server.py

# Is port available?
netstat -an | grep 9669

# Test direct connection
telnet localhost 9669
```

#### 2. Request Timeout

**Error:** `Request timeout after 30s`

**Causes:**
- Server processing too slow
- Network issues
- Server crashed

**Fix:**
- Check server logs
- Increase timeout in `client.ts`:
  ```typescript
  setTimeout(() => {
    // ...
  }, 60000);  // 60s instead of 30s
  ```

#### 3. Invalid Response

**Error:** `Failed to parse response`

**Check:**
- Server sending valid JSON
- Response matches JSON-RPC 2.0 spec
- No extra output mixed with JSON

---

## 🚀 Performance Optimization

### 1. Connection Pooling

Reuse WebSocket connection:

```typescript
// client.ts - already implemented
private reconnectAttempts = 0;
private maxReconnectAttempts = 5;
```

### 2. Request Caching

Cache repeated requests:

```typescript
private cache = new Map<string, any>();

async chat(message: string): Promise<string> {
    const cacheKey = `chat:${message}`;
    
    if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
    }
    
    const result = await this.sendRequest('ai/chat', { message });
    this.cache.set(cacheKey, result.message);
    
    return result.message;
}
```

### 3. Streaming Responses

For long AI responses, use streaming:

```python
# Server: Implement streaming
async def handle_ai_chat_stream(self, params):
    """Stream AI response"""
    for chunk in ai_model.stream(params['message']):
        yield {
            "jsonrpc": "2.0",
            "method": "ai/chat/chunk",
            "params": {"chunk": chunk}
        }
```

```typescript
// Client: Handle streams
onStreamChunk(callback: (chunk: string) => void) {
    this.ws.on('message', (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.method === 'ai/chat/chunk') {
            callback(msg.params.chunk);
        }
    });
}
```

---

## 📋 Integration Checklist

Before deploying:

- [ ] Server imports BlondE CLI correctly
- [ ] WebSocket server running
- [ ] All RPC methods implemented
- [ ] API keys stored securely
- [ ] Server auto-starts from IDE
- [ ] Connection reconnects on failure
- [ ] Error handling works
- [ ] Logging configured
- [ ] Performance acceptable (<1s responses)
- [ ] Tested all features end-to-end

---

**Integration complete?** Move on to [TESTER_GUIDE.md](./TESTER_GUIDE.md)
