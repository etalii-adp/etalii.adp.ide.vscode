import * as assert from 'node:assert';
import * as vscode from 'vscode';
import { closeAll, drawn, example, until } from './support';

// A tool opened with its Definition version (etalii.adp spec 095, FR-006, FR-007, FR-011, FR-015): the tool's
// setting under ADP, Tools picks the version as a document opens, an edit is one edit of the text document, and a
// document that is only looked at is not changed.
const viewType = 'etalii.adp.systems.causal-loop-diagram';
const edit = (request: unknown): Thenable<{ result: string; sentence?: string } | undefined> => vscode.commands.executeCommand('etalii.adp.test.edit', request);
const state = (): Thenable<{ toolVersion?: string; scene?: { nodes: { id: string; labels: { text: string }[] }[] } } | undefined> => vscode.commands.executeCommand('etalii.adp.test.state');
const setting = vscode.workspace.getConfiguration('adp.tools');

suite('A causal loop diagram opened with its Definition version', () => {
  teardown(async () => {
    await closeAll();
    await setting.update('causalLoopDiagram', undefined, vscode.ConfigurationTarget.Global);
  });

  test('the setting can be set to Definition, and a document opened then is run from its description', async () => {
    const properties = vscode.extensions.getExtension('etalii.adp')!.packageJSON.contributes.configuration.properties;
    assert.deepStrictEqual(properties['adp.tools.causalLoopDiagram'].enum, ['Code', 'Definition']);

    const uri = example('causal-loop-diagram', 'on-call', 'on-call.cld');
    await vscode.commands.executeCommand('vscode.openWith', uri, viewType);
    await drawn();
    assert.strictEqual((await state())?.toolVersion, 'Code', 'Code until the setting says otherwise');
    await closeAll();

    await setting.update('causalLoopDiagram', 'Definition', vscode.ConfigurationTarget.Global);
    await vscode.commands.executeCommand('vscode.openWith', uri, viewType);
    const shown = await drawn();
    assert.strictEqual((await state())?.toolVersion, 'Definition');
    assert.ok(shown.scene!.nodes.some((node) => node.labels.some((label) => label.text === 'Fatigue')), 'the diagram is drawn from its description');
    const document = await vscode.workspace.openTextDocument(uri);
    assert.strictEqual(document.isDirty, false, 'a document that is only looked at is not changed');
    const original = document.getText();

    // An edit is one edit of the text document, which one undo takes back.
    assert.deepStrictEqual(await edit({ kind: 'action', action: 'causal-loop.make-negative', id: 'link:onCallLoad|fatigue' }), { result: 'applied' });
    await until('the edit to be in the document', () => document.getText().includes('link onCallLoad -> fatigue -'));
    assert.strictEqual(document.isDirty, true, 'the edit is the text document\'s');
    await vscode.commands.executeCommand('undo');
    await until('undo to take the edit back', () => document.getText() === original);
  });

  test('an editor that is open keeps its version when the setting changes', async () => {
    const uri = example('causal-loop-diagram', 'on-call', 'on-call.cld');
    await vscode.commands.executeCommand('vscode.openWith', uri, viewType);
    await drawn();
    await setting.update('causalLoopDiagram', 'Definition', vscode.ConfigurationTarget.Global);
    assert.strictEqual((await state())?.toolVersion, 'Code');
  });
});
