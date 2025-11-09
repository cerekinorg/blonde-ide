import * as vscode from 'vscode';
import { BlondEClient } from './client';

export class CodeActionsProvider implements vscode.CodeActionProvider {
    private client: BlondEClient;

    constructor(client: BlondEClient) {
        this.client = client;
    }

    provideCodeActions(
        document: vscode.TextDocument,
        range: vscode.Range | vscode.Selection,
        context: vscode.CodeActionContext,
        token: vscode.CancellationToken
    ): vscode.CodeAction[] {
        const actions: vscode.CodeAction[] = [];

        // Only show actions when there's a selection or diagnostic
        const hasSelection = !range.isEmpty;
        const hasDiagnostics = context.diagnostics.length > 0;

        if (hasSelection || hasDiagnostics) {
            // Explain Code action
            const explainAction = new vscode.CodeAction(
                '🤖 BlondE: Explain this code',
                vscode.CodeActionKind.Empty
            );
            explainAction.command = {
                command: 'blonde.explainCode',
                title: 'Explain Code'
            };
            actions.push(explainAction);

            // Fix Code action (especially useful with diagnostics)
            if (hasDiagnostics) {
                const fixAction = new vscode.CodeAction(
                    '🤖 BlondE: Fix this issue',
                    vscode.CodeActionKind.QuickFix
                );
                fixAction.command = {
                    command: 'blonde.fixCode',
                    title: 'Fix Code'
                };
                fixAction.isPreferred = true;
                actions.push(fixAction);
            }

            // Refactor Code action
            if (hasSelection) {
                const refactorAction = new vscode.CodeAction(
                    '🤖 BlondE: Refactor this code',
                    vscode.CodeActionKind.RefactorRewrite
                );
                refactorAction.command = {
                    command: 'blonde.refactorCode',
                    title: 'Refactor Code'
                };
                actions.push(refactorAction);
            }

            // Inline Edit action
            const inlineEditAction = new vscode.CodeAction(
                '🤖 BlondE: Edit with AI...',
                vscode.CodeActionKind.RefactorRewrite
            );
            inlineEditAction.command = {
                command: 'blonde.inlineEdit',
                title: 'Inline Edit'
            };
            actions.push(inlineEditAction);
        }

        return actions;
    }
}
