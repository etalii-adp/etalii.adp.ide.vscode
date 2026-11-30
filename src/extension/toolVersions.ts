import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { describedToolType, type DescribedRuntime, type DescriptionFiles } from '../core/described/describedToolType';
import { settingOf, toolsSection, versionOf, type ToolVersion } from '../core/described/versions';
import type { DiagramToolType } from '../core/frame/toolType';
import { describedRuntime } from './describedRuntime';
import type { AnyToolType } from './toolTypes';

/**
 * The version a tool's setting names for a document as it opens (etalii.adp spec 095, FR-006): read in the
 * document's own scope, so a workspace's or a folder's choice is the one that counts there. `offered` says whether
 * the tool has a Definition version in this plug-in; without one it is Code whatever the settings hold.
 */
export function versionFor(displayName: string, resource: vscode.Uri | undefined, offered: boolean): ToolVersion {
  return versionOf(vscode.workspace.getConfiguration(toolsSection, resource).get(settingOf(displayName)), offered);
}

/** The tool type a document opens with: the version it is, and why it is the Code version where Definition was asked for. */
export interface ChosenVersion {
  readonly type: AnyToolType;
  readonly version: ToolVersion;
  readonly fellBack?: string;
}

/** The folders of `definitions/` whose tools are delivered as their Definition version, by `definitions/described.json`. */
function deliveredAt(extensionPath: string): readonly string[] {
  try {
    const listed = (JSON.parse(fs.readFileSync(path.join(extensionPath, 'definitions', 'described.json'), 'utf8')) as { described?: unknown }).described;
    return Array.isArray(listed) ? listed.filter((tool): tool is string => typeof tool === 'string') : [];
  } catch {
    return [];
  }
}

/** A delivered tool: the origin its specification names, and its description's files. */
function descriptionAt(extensionPath: string, tool: string): { readonly origin: string; readonly description: DescriptionFiles } | undefined {
  const folder = path.join(extensionPath, 'definitions', tool);
  try {
    const names = fs.readdirSync(folder);
    const specification = names.find((name) => /\.(dis|des)$/.test(name));
    if (specification === undefined || !names.includes(`${tool}.atd`)) return undefined;
    const origin = (JSON.parse(fs.readFileSync(path.join(folder, specification), 'utf8')) as { language: { origin: string } }).language.origin;
    const files = Object.fromEntries(names.filter((name) => name.endsWith('.atd')).map((name) => [name, fs.readFileSync(path.join(folder, name), 'utf8')]));
    return { origin, description: { root: `${tool}.atd`, files } };
  } catch {
    return undefined;
  }
}

/**
 * The two versions of the tools (etalii.adp spec 095): which tools this plug-in delivers as their Definition
 * version, each made from its description the first time a document asks for it, and the version a document opens
 * with by its tool's setting. A tool whose Definition version cannot be made opens with its Code version, and the
 * person is told why, once for each tool.
 */
export class ToolVersions {
  private readonly descriptions = new Map<string, DescriptionFiles>();
  private readonly made = new Map<string, AnyToolType | { readonly reason: string }>();
  private readonly told = new Set<string>();
  private runtime: DescribedRuntime | { readonly reason: string } | undefined;

  constructor(private readonly extensionPath: string) {
    for (const tool of deliveredAt(extensionPath)) {
      const found = descriptionAt(extensionPath, tool);
      if (found) this.descriptions.set(found.origin, found.description);
    }
  }

  /** Whether the tool type is delivered as its Definition version too. */
  offers(type: AnyToolType): boolean {
    return type.kind === 'diagram' && this.descriptions.has(type.origin);
  }

  /** The Definition version of a tool type, made once; or why there is none. */
  private definitionOf(type: AnyToolType): AnyToolType | { readonly reason: string } {
    const known = this.made.get(type.origin);
    if (known !== undefined) return known;
    this.runtime ??= describedRuntime(this.extensionPath);
    const made = 'reason' in this.runtime ? this.runtime : describedToolType(type as DiagramToolType, this.descriptions.get(type.origin)!, this.runtime);
    this.made.set(type.origin, made as AnyToolType | { readonly reason: string });
    return this.made.get(type.origin)!;
  }

  /** The tool type `document` opens with: its tool's setting, read now, in the document's scope. */
  chosen(type: AnyToolType, resource: vscode.Uri | undefined): ChosenVersion {
    if (!this.offers(type) || versionFor(type.displayName, resource, true) === 'Code') return { type, version: 'Code' };
    const definition = this.definitionOf(type);
    return 'reason' in definition ? { type, version: 'Code', fellBack: definition.reason } : { type: definition, version: 'Definition' };
  }

  /** Says, once for a tool, that its files open with the Code version though Definition was asked for, and why. */
  tellFallBack(type: AnyToolType, reason: string): void {
    if (this.told.has(type.origin)) return;
    this.told.add(type.origin);
    void vscode.window.showInformationMessage(`${type.displayName}: opened with the Code version, not the Definition version. ${reason}`);
  }
}
