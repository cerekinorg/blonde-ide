import * as vscode from 'vscode';
import { BlondEClient } from './client';

export class ChatViewProvider implements vscode.WebviewViewProvider {
    private view?: vscode.WebviewView;
    private client: BlondEClient;
    private chatHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    constructor(
        private readonly extensionUri: vscode.Uri,
        client: BlondEClient
    ) {
        this.client = client;
    }

    resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        token: vscode.CancellationToken
    ): void | Thenable<void> {
        this.view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.extensionUri]
        };

        webviewView.webview.html = this.getHtmlContent(webviewView.webview);

        // Handle messages from webview
        webviewView.webview.onDidReceiveMessage(async (message) => {
            switch (message.type) {
                case 'sendMessage':
                    await this.handleUserMessage(message.text);
                    break;
                case 'clearChat':
                    this.chatHistory = [];
                    this.updateChatHistory();
                    break;
            }
        });
    }

    private async handleUserMessage(text: string): Promise<void> {
        if (!text.trim()) {
            return;
        }

        // Add user message to history
        this.chatHistory.push({ role: 'user', content: text });
        this.updateChatHistory();

        // Show loading indicator
        this.view?.webview.postMessage({ type: 'loading', isLoading: true });

        try {
            // Get context from active editor
            const editor = vscode.window.activeTextEditor;
            let context = '';
            
            if (editor) {
                const document = editor.document;
                const selection = editor.selection;
                
                if (!selection.isEmpty) {
                    context = document.getText(selection);
                } else {
                    // Include current file context
                    const lineCount = Math.min(document.lineCount, 100);
                    context = document.getText(
                        new vscode.Range(0, 0, lineCount, 0)
                    );
                }
            }

            // Send to AI
            const response = await this.client.chat(text, context);

            // Add assistant response to history
            this.chatHistory.push({ role: 'assistant', content: response });
            this.updateChatHistory();

        } catch (error) {
            vscode.window.showErrorMessage(`AI chat failed: ${error}`);
            this.chatHistory.push({ 
                role: 'assistant', 
                content: `Error: ${error}` 
            });
            this.updateChatHistory();
        } finally {
            this.view?.webview.postMessage({ type: 'loading', isLoading: false });
        }
    }

    private updateChatHistory(): void {
        this.view?.webview.postMessage({
            type: 'updateHistory',
            history: this.chatHistory
        });
    }

    private getHtmlContent(webview: vscode.Webview): string {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BlondE AI Chat</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            height: 100vh;
            display: flex;
            flex-direction: column;
        }

        #header {
            padding: 12px 16px;
            border-bottom: 1px solid var(--vscode-panel-border);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        #header h3 {
            font-size: 13px;
            font-weight: 600;
            color: var(--vscode-foreground);
        }

        #clearBtn {
            background: none;
            border: 1px solid var(--vscode-button-border);
            color: var(--vscode-button-foreground);
            padding: 4px 8px;
            border-radius: 2px;
            cursor: pointer;
            font-size: 11px;
        }

        #clearBtn:hover {
            background-color: var(--vscode-button-hoverBackground);
        }

        #chatContainer {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .message {
            display: flex;
            flex-direction: column;
            gap: 4px;
            max-width: 90%;
        }

        .message.user {
            align-self: flex-end;
        }

        .message.assistant {
            align-self: flex-start;
        }

        .message-header {
            font-size: 11px;
            font-weight: 600;
            opacity: 0.8;
        }

        .message.user .message-header {
            text-align: right;
        }

        .message-content {
            padding: 8px 12px;
            border-radius: 6px;
            line-height: 1.5;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .message.user .message-content {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
        }

        .message.assistant .message-content {
            background-color: var(--vscode-input-background);
            border: 1px solid var(--vscode-input-border);
        }

        .message-content code {
            background-color: var(--vscode-textCodeBlock-background);
            padding: 2px 4px;
            border-radius: 3px;
            font-family: var(--vscode-editor-font-family);
        }

        #inputContainer {
            padding: 12px 16px;
            border-top: 1px solid var(--vscode-panel-border);
            display: flex;
            gap: 8px;
        }

        #messageInput {
            flex: 1;
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            padding: 8px 12px;
            border-radius: 4px;
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            resize: vertical;
            min-height: 36px;
            max-height: 120px;
        }

        #messageInput:focus {
            outline: none;
            border-color: var(--vscode-focusBorder);
        }

        #sendBtn {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 600;
            font-size: 12px;
        }

        #sendBtn:hover:not(:disabled) {
            background-color: var(--vscode-button-hoverBackground);
        }

        #sendBtn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        .loading {
            display: none;
            align-self: center;
            color: var(--vscode-descriptionForeground);
            font-style: italic;
            font-size: 12px;
        }

        .loading.active {
            display: block;
        }
    </style>
</head>
<body>
    <div id="header">
        <h3>🤖 BlondE AI</h3>
        <button id="clearBtn">Clear</button>
    </div>
    
    <div id="chatContainer">
        <div class="message assistant">
            <div class="message-header">BlondE AI</div>
            <div class="message-content">Hi! I'm BlondE AI. How can I help you today?</div>
        </div>
    </div>
    
    <div id="inputContainer">
        <textarea id="messageInput" placeholder="Ask me anything..." rows="1"></textarea>
        <button id="sendBtn">Send</button>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        const chatContainer = document.getElementById('chatContainer');
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        const clearBtn = document.getElementById('clearBtn');

        // Handle send button
        sendBtn.addEventListener('click', sendMessage);
        
        // Handle Enter key (Shift+Enter for new line)
        messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // Handle clear button
        clearBtn.addEventListener('click', () => {
            vscode.postMessage({ type: 'clearChat' });
            chatContainer.innerHTML = '<div class="message assistant"><div class="message-header">BlondE AI</div><div class="message-content">Hi! I\\'m BlondE AI. How can I help you today?</div></div>';
        });

        function sendMessage() {
            const text = messageInput.value.trim();
            if (!text) return;

            vscode.postMessage({ type: 'sendMessage', text });
            messageInput.value = '';
            messageInput.style.height = 'auto';
        }

        // Auto-resize textarea
        messageInput.addEventListener('input', () => {
            messageInput.style.height = 'auto';
            messageInput.style.height = messageInput.scrollHeight + 'px';
        });

        // Handle messages from extension
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.type) {
                case 'updateHistory':
                    renderChatHistory(message.history);
                    break;
                case 'loading':
                    sendBtn.disabled = message.isLoading;
                    break;
            }
        });

        function renderChatHistory(history) {
            chatContainer.innerHTML = '';
            
            history.forEach(msg => {
                const messageDiv = document.createElement('div');
                messageDiv.className = \`message \${msg.role}\`;
                
                const headerDiv = document.createElement('div');
                headerDiv.className = 'message-header';
                headerDiv.textContent = msg.role === 'user' ? 'You' : 'BlondE AI';
                
                const contentDiv = document.createElement('div');
                contentDiv.className = 'message-content';
                contentDiv.textContent = msg.content;
                
                messageDiv.appendChild(headerDiv);
                messageDiv.appendChild(contentDiv);
                chatContainer.appendChild(messageDiv);
            });

            // Scroll to bottom
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    </script>
</body>
</html>`;
    }
}
