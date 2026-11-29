// The two versions a tool may be opened with, and the setting that names one (etalii.adp spec 095). The Code version
// is the tool as this host has run it so far, read from its specification and binding with the plugins the host
// carries; the Definition version is the tool run from its ADP tool description. Nothing here knows a tool type: a
// setting is named by the tool's display name, as `scripts/sync-definitions.mjs` writes it into the manifest.

/** How a tool's files are opened. */
export type ToolVersion = 'Code' | 'Definition';

/** The section of the editor's settings the tools' settings are in. */
export const toolsSection = 'adp.tools';

/** The last part of a tool's setting, from its display name: "Causal loop diagram" is `causalLoopDiagram`. */
export function settingOf(displayName: string): string {
  return displayName.split(/[^A-Za-z0-9]+/).filter((word) => word !== '').map((word, index) => (index === 0 ? word.toLowerCase() : word[0].toUpperCase() + word.slice(1).toLowerCase())).join('');
}

/**
 * The version a setting's value names for a tool: Definition only when the value says so and the tool is offered as
 * one. Any other value, one the settings refuse included, is Code.
 */
export function versionOf(value: unknown, offered: boolean): ToolVersion {
  return value === 'Definition' && offered ? 'Definition' : 'Code';
}

/** What says, where a person looks at a tool, that it is open with its Definition version; nothing for the Code version, which shows nothing new. */
export function versionMark(version: ToolVersion | undefined): string | undefined {
  return version === 'Definition' ? 'Definition' : undefined;
}

/** The sentence that goes with the mark: which version has the document open, and what that is. */
export function versionSentence(displayName: string): string {
  return `${displayName}: open with the Definition version, the tool run from its ADP tool description. Its setting is under ADP, Tools.`;
}
