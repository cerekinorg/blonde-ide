import * as vscode from 'vscode';
import { BlondEClient } from './client';

export class InlineEditProvider {
    private client: BlondEClient;
    private decorationType: vscode.TextEditorDecorationType;

    constructor(client: BlondEClient) {
        this.client = client;
        
        // Create decoration type for AI suggestions
        this.decorationType = vscode.window.createTextEditorDecorationType({
            backgroundColor: new vscode.ThemeColor('editor.findMatchHighlightBackground'),
            border: '1px solid',
            borderColor: new vscode.ThemeColor('editorInfo.foreground')
        });
    }

    async showInlineEdit(): Promise<void> {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }

        // Get instruction from user
        const instruction = await vscode.window.showInputBox({
            prompt: 'What would you like me to do with the code?',
            placeHolder: 'e.g., Add error handling, Optimize this function, Add comments'
        });

        if (!instruction) {
            return;
        }

        const selection = editor.selection;
        const code = editor.document.getText(selection);

        if (!code) {
            vscode.window.showErrorMessage('No code selected. Select some code first.');
            return;
        }

        try {
            // Show progress
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'BlondE AI is editing your code...',
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 30 });

                // Get AI edit suggestion
                const editedCode = await this.client.edit(code, instruction);
                
                progress.report({ increment: 70 });

                // Show diff and ask for confirmation
                const accept = await this.showDiff(
                    editor.document.uri,
                    code,
                    editedCode,
                    selection
                );

                if (accept) {
                    await editor.edit(editBuilder => {
                        editBuilder.replace(selection, editedCode);
                    });
                    vscode.window.showInformationMessage('✅ Code updated!');
                } else {
                    vscode.window.showInformationMessage('Edit cancelled');
                }
            });

        } catch (error) {
            vscode.window.showErrorMessage(`Inline edit failed: ${error}`);
        }
    }

    private async showDiff(
        originalUri: vscode.Uri,
        originalCode: string,
        editedCode: string,
        selection: vscode.Selection
    ): Promise<boolean> {
        // Create temporary documents for diff view
        const originalDoc = await vscode.workspace.openTextDocument({
            content: originalCode,
            language: vscode.window.activeTextEditor?.document.languageId
        });

        const editedDoc = await vscode.workspace.openTextDocument({
            content: editedCode,
            language: vscode.window.activeTextEditor?.document.languageId
        });

        // Show diff
        await vscode.commands.executeCommand(
            'vscode.diff',
            originalDoc.uri,
            editedDoc.uri,
            'BlondE AI Suggestion (Original ↔ Edited)',
            { preview: true }
        );

        // Ask user to accept or reject
        const choice = await vscode.window.showInformationMessage(
            'Accept AI changes?',
            { modal: true },
            'Accept',
            'Reject'
        );

        return choice === 'Accept';
    }
}
