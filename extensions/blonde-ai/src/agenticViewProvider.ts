import * as vscode from 'vscode';
import { BlondEClient } from './client';

interface AgenticTask {
    id: string;
    description: string;
    status: 'planning' | 'executing' | 'completed' | 'failed';
    steps: string[];
    currentStep?: number;
}

export class AgenticViewProvider implements vscode.TreeDataProvider<TaskItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<TaskItem | undefined | void>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

    private tasks: Map<string, AgenticTask> = new Map();
    private client: BlondEClient;

    constructor(client: BlondEClient) {
        this.client = client;
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: TaskItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: TaskItem): Thenable<TaskItem[]> {
        if (!element) {
            // Root level - show all tasks
            const items: TaskItem[] = [];
            
            this.tasks.forEach((task, id) => {
                items.push(new TaskItem(
                    task.description,
                    task.status,
                    vscode.TreeItemCollapsibleState.Collapsed,
                    id
                ));
            });

            if (items.length === 0) {
                items.push(new TaskItem(
                    'No active tasks',
                    'idle',
                    vscode.TreeItemCollapsibleState.None
                ));
            }

            return Promise.resolve(items);
        } else {
            // Show task steps
            const task = this.tasks.get(element.taskId || '');
            if (!task) {
                return Promise.resolve([]);
            }

            const stepItems = task.steps.map((step, index) => {
                const isCurrent = task.currentStep === index;
                const isPast = task.currentStep !== undefined && index < task.currentStep;
                
                let status: string;
                if (isCurrent) {
                    status = 'executing';
                } else if (isPast) {
                    status = 'completed';
                } else {
                    status = 'pending';
                }

                return new TaskItem(
                    step,
                    status,
                    vscode.TreeItemCollapsibleState.None
                );
            });

            return Promise.resolve(stepItems);
        }
    }

    async startTask(description: string): Promise<void> {
        try {
            // Show progress
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Planning agentic task...',
                cancellable: false
            }, async (progress) => {
                // Get workspace context
                const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
                const context = workspaceRoot ? `Working directory: ${workspaceRoot}` : '';

                // Plan the task
                const plan = await this.client.planTask(description, context);
                
                const taskId = plan.task_id || this.generateTaskId();
                const task: AgenticTask = {
                    id: taskId,
                    description,
                    status: 'planning',
                    steps: plan.steps || [],
                };

                this.tasks.set(taskId, task);
                this.refresh();

                // Ask for confirmation
                const config = vscode.workspace.getConfiguration('blonde');
                const confirmBeforeExecute = config.get('agentic.confirmBeforeExecute', true);

                let shouldExecute = true;
                if (confirmBeforeExecute) {
                    const choice = await vscode.window.showInformationMessage(
                        `Execute agentic task: ${description}?\n\nSteps:\n${plan.steps.join('\n')}`,
                        { modal: true },
                        'Execute',
                        'Cancel'
                    );
                    shouldExecute = choice === 'Execute';
                }

                if (shouldExecute) {
                    await this.executeTask(taskId);
                }
            });

        } catch (error) {
            vscode.window.showErrorMessage(`Failed to start task: ${error}`);
        }
    }

    private async executeTask(taskId: string): Promise<void> {
        const task = this.tasks.get(taskId);
        if (!task) {
            return;
        }

        task.status = 'executing';
        this.refresh();

        try {
            // Execute the task
            const result = await this.client.executeTask(taskId);
            
            // Poll for status updates
            const interval = setInterval(async () => {
                try {
                    const status = await this.client.getTaskStatus(taskId);
                    
                    if (status.current_step !== undefined) {
                        task.currentStep = status.current_step;
                        this.refresh();
                    }

                    if (status.status === 'completed' || status.status === 'failed') {
                        clearInterval(interval);
                        task.status = status.status;
                        this.refresh();

                        if (status.status === 'completed') {
                            vscode.window.showInformationMessage(
                                `✅ Task completed: ${task.description}`
                            );
                        } else {
                            vscode.window.showErrorMessage(
                                `❌ Task failed: ${task.description}`
                            );
                        }
                    }
                } catch (error) {
                    clearInterval(interval);
                    console.error('Failed to get task status:', error);
                }
            }, 2000); // Poll every 2 seconds

        } catch (error) {
            task.status = 'failed';
            this.refresh();
            vscode.window.showErrorMessage(`Task execution failed: ${error}`);
        }
    }

    private generateTaskId(): string {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

class TaskItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly status: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly taskId?: string
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label} - ${status}`;
        this.iconPath = this.getIcon(status);
    }

    private getIcon(status: string): vscode.ThemeIcon {
        switch (status) {
            case 'planning':
                return new vscode.ThemeIcon('loading~spin');
            case 'executing':
                return new vscode.ThemeIcon('debug-start');
            case 'completed':
                return new vscode.ThemeIcon('check');
            case 'failed':
                return new vscode.ThemeIcon('error');
            case 'pending':
                return new vscode.ThemeIcon('circle-outline');
            default:
                return new vscode.ThemeIcon('info');
        }
    }
}
