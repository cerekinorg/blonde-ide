import * as vscode from 'vscode';
import * as path from 'path';
import { spawn, ChildProcess } from 'child_process';

export class ServerManager {
    private serverProcess?: ChildProcess;
    private context: vscode.ExtensionContext;
    private outputChannel: vscode.OutputChannel;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.outputChannel = vscode.window.createOutputChannel('BlondE Server');
    }

    async start(): Promise<void> {
        if (this.serverProcess) {
            this.outputChannel.appendLine('Server already running');
            return;
        }

        const config = vscode.workspace.getConfiguration('blonde');
        const port = config.get<number>('server.port', 9669);

        // Find server.py - look in parent directory structure
        const serverPath = this.findServerPath();
        
        if (!serverPath) {
            vscode.window.showErrorMessage(
                'BlondE server not found. Please install blonde-server or configure path.'
            );
            return;
        }

        this.outputChannel.appendLine(`Starting BlondE server on port ${port}...`);
        this.outputChannel.appendLine(`Server path: ${serverPath}`);

        try {
            this.serverProcess = spawn('python3', [
                serverPath,
                '--mode', 'daemon',
                '--port', port.toString(),
                '--log-level', 'info'
            ], {
                cwd: path.dirname(serverPath)
            });

            this.serverProcess.stdout?.on('data', (data) => {
                this.outputChannel.appendLine(`[SERVER] ${data.toString().trim()}`);
            });

            this.serverProcess.stderr?.on('data', (data) => {
                this.outputChannel.appendLine(`[ERROR] ${data.toString().trim()}`);
            });

            this.serverProcess.on('error', (error) => {
                this.outputChannel.appendLine(`Failed to start server: ${error.message}`);
                vscode.window.showErrorMessage(`BlondE server failed: ${error.message}`);
            });

            this.serverProcess.on('exit', (code) => {
                this.outputChannel.appendLine(`Server exited with code ${code}`);
                this.serverProcess = undefined;
            });

            // Wait a bit for server to start
            await new Promise(resolve => setTimeout(resolve, 2000));
            this.outputChannel.appendLine('BlondE server started successfully');
            
        } catch (error) {
            this.outputChannel.appendLine(`Failed to start server: ${error}`);
            throw error;
        }
    }

    stop(): void {
        if (this.serverProcess) {
            this.outputChannel.appendLine('Stopping BlondE server...');
            this.serverProcess.kill();
            this.serverProcess = undefined;
        }
    }

    private findServerPath(): string | undefined {
        // Try to find server.py in the project structure
        const workspaceFolders = vscode.workspace.workspaceFolders;
        
        if (!workspaceFolders) {
            return undefined;
        }

        const possiblePaths = [
            // If opened in blonde-ide folder
            path.join(workspaceFolders[0].uri.fsPath, '..', 'blonde-server', 'server.py'),
            // If opened in root blond_ide folder
            path.join(workspaceFolders[0].uri.fsPath, 'blonde-server', 'server.py'),
            // If server is in workspace
            path.join(workspaceFolders[0].uri.fsPath, 'server.py'),
        ];

        const fs = require('fs');
        for (const serverPath of possiblePaths) {
            if (fs.existsSync(serverPath)) {
                return serverPath;
            }
        }

        return undefined;
    }

    isRunning(): boolean {
        return !!this.serverProcess;
    }
}
