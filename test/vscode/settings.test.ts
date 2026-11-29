import * as assert from 'node:assert';
import * as vscode from 'vscode';

// The settings under ADP, Tools (etalii.adp spec 095, FR-001 to FR-005): contributed through the editor's own
// settings, one per tool, each at Code.
suite('The settings under ADP, Tools', () => {
  const properties = (): Record<string, { enum: string[]; default: string }> => {
    const extension = vscode.extensions.getExtension('etalii.adp');
    assert.ok(extension);
    return extension.packageJSON.contributes.configuration.properties;
  };

  test('hold one setting per tool, which the editor reads as Code', () => {
    const tools = Object.keys(properties()).filter((key) => key.startsWith('adp.tools.'));
    assert.strictEqual(tools.length, 12);
    const settings = vscode.workspace.getConfiguration('adp.tools');
    for (const key of tools) {
      const name = key.slice('adp.tools.'.length);
      assert.strictEqual(settings.get(name), 'Code', key);
      assert.strictEqual(settings.inspect(name)?.defaultValue, 'Code', key);
    }
  });

  test('are read in a document\'s own scope', () => {
    const folder = vscode.workspace.workspaceFolders?.[0];
    assert.ok(folder);
    assert.strictEqual(vscode.workspace.getConfiguration('adp.tools', folder.uri).get('causalLoopDiagram'), 'Code');
  });
});
