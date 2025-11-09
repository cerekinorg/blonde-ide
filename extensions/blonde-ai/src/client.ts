import WebSocket from 'ws';

interface RPCRequest {
    jsonrpc: '2.0';
    method: string;
    params: any;
    id: number;
}

interface RPCResponse {
    jsonrpc: '2.0';
    result?: any;
    error?: {
        code: number;
        message: string;
        data?: any;
    };
    id: number;
}

export class BlondEClient {
    private ws?: WebSocket;
    private host: string;
    private port: number;
    private requestId = 0;
    private pendingRequests = new Map<number, {
        resolve: (value: any) => void;
        reject: (error: any) => void;
    }>();
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    constructor(host: string, port: number) {
        this.host = host;
        this.port = port;
    }

    async connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            const url = `ws://${this.host}:${this.port}`;
            this.ws = new WebSocket(url);

            this.ws!.on('open', () => {
                console.log('Connected to BlondE server');
                this.reconnectAttempts = 0;
                resolve();
            });

            this.ws!.on('message', (data: WebSocket.Data) => {
                try {
                    const response: RPCResponse = JSON.parse(data.toString());
                    this.handleResponse(response);
                } catch (error) {
                    console.error('Failed to parse response:', error);
                }
            });

            this.ws!.on('error', (error: Error) => {
                console.error('WebSocket error:', error);
                reject(error);
            });

            this.ws!.on('close', () => {
                console.log('Disconnected from BlondE server');
                this.handleDisconnect();
            });
        });
    }

    disconnect(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = undefined;
        }
    }

    private handleDisconnect(): void {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... (attempt ${this.reconnectAttempts})`);
            setTimeout(() => {
                this.connect().catch(err => 
                    console.error('Reconnection failed:', err)
                );
            }, 2000 * this.reconnectAttempts);
        }
    }

    private handleResponse(response: RPCResponse): void {
        const pending = this.pendingRequests.get(response.id);
        if (!pending) {
            console.warn('Received response for unknown request:', response.id);
            return;
        }

        this.pendingRequests.delete(response.id);

        if (response.error) {
            pending.reject(new Error(response.error.message));
        } else {
            pending.resolve(response.result);
        }
    }

    private async sendRequest(method: string, params: any = {}): Promise<any> {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            throw new Error('Not connected to BlondE server');
        }

        const id = ++this.requestId;
        const request: RPCRequest = {
            jsonrpc: '2.0',
            method,
            params,
            id
        };

        return new Promise((resolve, reject) => {
            this.pendingRequests.set(id, { resolve, reject });
            
            this.ws!.send(JSON.stringify(request), (error?: Error) => {
                if (error) {
                    this.pendingRequests.delete(id);
                    reject(error);
                }
            });

            // Timeout after 30 seconds
            setTimeout(() => {
                if (this.pendingRequests.has(id)) {
                    this.pendingRequests.delete(id);
                    reject(new Error('Request timeout'));
                }
            }, 30000);
        });
    }

    // AI Operations
    async chat(message: string, context?: string): Promise<string> {
        const response = await this.sendRequest('ai/chat', { message, context });
        return response.message;
    }

    async complete(code: string, position: number): Promise<string> {
        const response = await this.sendRequest('ai/complete', { code, position });
        return response.completion;
    }

    async edit(code: string, instruction: string): Promise<string> {
        const response = await this.sendRequest('ai/edit', { code, instruction });
        return response.edited_code;
    }

    async explain(code: string): Promise<string> {
        const response = await this.sendRequest('ai/explain', { code });
        return response.explanation;
    }

    async fix(code: string): Promise<string> {
        const response = await this.sendRequest('ai/fix', { code });
        return response.fixed_code;
    }

    async refactor(code: string): Promise<string> {
        const response = await this.sendRequest('ai/refactor', { code });
        return response.refactored_code;
    }

    // Agentic Operations
    async planTask(task: string, context?: string): Promise<any> {
        return await this.sendRequest('agent/plan', { task, context });
    }

    async executeTask(taskId: string): Promise<any> {
        return await this.sendRequest('agent/execute', { task_id: taskId });
    }

    async getTaskStatus(taskId: string): Promise<any> {
        return await this.sendRequest('agent/status', { task_id: taskId });
    }

    async cancelTask(taskId: string): Promise<void> {
        await this.sendRequest('agent/cancel', { task_id: taskId });
    }

    // Model Operations
    async listModels(): Promise<any[]> {
        const response = await this.sendRequest('model/list');
        return response.models;
    }

    async selectModel(model: string): Promise<void> {
        await this.sendRequest('model/select', { model });
    }
}
