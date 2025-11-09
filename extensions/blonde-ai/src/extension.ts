import * as vscode from 'vscode';
import { BlondEClient } from './client';
import { ChatViewProvider } from './chatViewProvider';
import { InlineEditProvider } from './inlineEditProvider';
import { CodeActionsProvider } from './codeActionsProvider';
import { AgenticViewProvider } from './agenticViewProvider';
import { ServerManager } from './serverManager';

let client: BlondEClient;
let serverManager: ServerManager;

export async function activate(context: vscode.ExtensionContext) {
    console.log('BlondE AI extension is now active!');

    // Initialize server manager
    serverManager = new ServerManager(context);
    const config = vscode.workspace.getConfiguration('blonde');
    
    if (config.get('server.autoStart')) {
        await serverManager.start();
    }

    // Initialize RPC client
    const host = config.get<string>('server.host', 'localhost');
    const port = config.get<number>('server.port', 9669);
    client = new BlondEClient(host, port);

    try {
        await client.connect();
        vscode.window.showInformationMessage('BlondE AI connected!');
    } catch (error) {
        vscode.window.showErrorMessage(
            `Failed to connect to BlondE server: ${error}. Start server manually or check settings.`
        );
    }

    // Register Chat View Provider
    const chatProvider = new ChatViewProvider(context.extensionUri, client);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('blonde.chatView', chatProvider)
    );

    // Register Agentic View Provider
    const agenticProvider = new AgenticViewProvider(client);
    context.subscriptions.push(
        vscode.window.registerTreeDataProvider('blonde.agenticView', agenticProvider)
    );

    // Register Inline Edit Provider
    const inlineProvider = new InlineEditProvider(client);

    // Register Code Actions Provider
    const codeActionsProvider = new CodeActionsProvider(client);
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider('*', codeActionsProvider)
    );

    // Register Commands
    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.openChat', () => {
            vscode.commands.executeCommand('workbench.view.extension.blonde-ai');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.inlineEdit', async () => {
            await inlineProvider.showInlineEdit();
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.explainCode', async () => {
            await handleCodeAction('explain');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.fixCode', async () => {
            await handleCodeAction('fix');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.refactorCode', async () => {
            await handleCodeAction('refactor');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.startAgenticTask', async () => {
            const task = await vscode.window.showInputBox({
                prompt: 'Describe the task for the AI agent',
                placeHolder: 'e.g., Refactor authentication to use JWT'
            });

            if (task) {
                agenticProvider.startTask(task);
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.configureOpenAI', async () => {
            const apiKey = await vscode.window.showInputBox({
                prompt: 'Enter your OpenAI API Key',
                password: true
            });

            if (apiKey) {
                await context.secrets.store('blonde.openai.key', apiKey);
                vscode.window.showInformationMessage('OpenAI API key saved!');
            }
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('blonde.configureAnthropic', async () => {
            const apiKey = await vscode.window.showInputBox({
                prompt: 'Enter your Anthropic API Key',
                password: true
            });

            if (apiKey) {
                await context.secrets.store('blonde.anthropic.key', apiKey);
                vscode.window.showInformationMessage('Anthropic API key saved!');
            }
        })
    );

    // Status bar item
    const statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.text = '$(hubot) BlondE AI';
    statusBarItem.command = 'blonde.openChat';
    statusBarItem.tooltip = 'Click to open BlondE AI chat';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);
}

async function handleCodeAction(action: 'explain' | 'fix' | 'refactor') {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor');
        return;
    }

    const selection = editor.selection;
    const code = editor.document.getText(selection);

    if (!code) {
        vscode.window.showErrorMessage('No code selected');
        return;
    }

    try {
        let result: string;
        
        switch (action) {
            case 'explain':
                result = await client.explain(code);
                // Show explanation in output channel
                const outputChannel = vscode.window.createOutputChannel('BlondE AI');
                outputChannel.clear();
                outputChannel.appendLine('=== Code Explanation ===\n');
                outputChannel.appendLine(result);
                outputChannel.show();
                break;
            
            case 'fix':
                result = await client.fix(code);
                await editor.edit(editBuilder => {
                    editBuilder.replace(selection, result);
                });
                break;
            
            case 'refactor':
                result = await client.refactor(code);
                await editor.edit(editBuilder => {
                    editBuilder.replace(selection, result);
                });
                break;
        }
    } catch (error) {
        vscode.window.showErrorMessage(`AI action failed: ${error}`);
    }
}

export function deactivate() {
    if (client) {
        client.disconnect();
    }
    if (serverManager) {
        serverManager.stop();
    }
}
