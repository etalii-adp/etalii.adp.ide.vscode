import * as vscode from 'vscode';
import { settingOf, toolsSection, versionOf, type ToolVersion } from '../core/described/versions';

/**
 * The version a tool's setting names for a document as it opens (etalii.adp spec 095, FR-006): read in the
 * document's own scope, so a workspace's or a folder's choice is the one that counts there. `offered` says whether
 * the tool has a Definition version in this plug-in; without one it is Code whatever the settings hold.
 */
export function versionFor(displayName: string, resource: vscode.Uri | undefined, offered: boolean): ToolVersion {
  return versionOf(vscode.workspace.getConfiguration(toolsSection, resource).get(settingOf(displayName)), offered);
}
