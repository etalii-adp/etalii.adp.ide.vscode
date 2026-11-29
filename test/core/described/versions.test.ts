import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingOf, toolsSection, versionOf } from '../../../src/core/described/versions';
import { toolTypesAt } from '../../../src/extension/toolTypes';

// The setting of each tool under ADP, Tools (etalii.adp spec 095): the manifest, which `sync-definitions` writes,
// and the plug-in, which reads a setting by the tool's display name, agree on its key for every tool type the
// plug-in brings.
const root = join(__dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { contributes: { configuration: { title: string; properties: Record<string, { enum: string[]; default: string; scope: string; markdownDescription: string }> } } };
const settings = Object.fromEntries(Object.entries(manifest.contributes.configuration.properties).filter(([key]) => key.startsWith(`${toolsSection}.`)));
const described = (JSON.parse(readFileSync(join(root, 'definitions', 'described.json'), 'utf8')) as { described: string[] }).described;

describe('a tool\'s setting', () => {
  it('is named by the tool\'s display name', () => {
    expect(settingOf('Causal loop diagram')).toBe('causalLoopDiagram');
    expect(settingOf('Post-incident review designer')).toBe('postIncidentReviewDesigner');
    expect(settingOf('SLO map')).toBe('sloMap');
    expect(settingOf('Agent Behavior Modelling')).toBe('agentBehaviorModelling');
  });

  it('is in the manifest for every tool type the plug-in brings, and for nothing else', () => {
    const types = toolTypesAt(root);
    expect(types.length).toBe(12);
    expect(Object.keys(settings).sort()).toEqual(types.map((type) => `${toolsSection}.${settingOf(type.displayName)}`).sort());
    expect(manifest.contributes.configuration.title).toBe('ADP');
  });

  it('is Code by default, in a resource\'s scope, and offers Definition only for a tool delivered as one', () => {
    for (const [key, setting] of Object.entries(settings)) {
      expect(setting.default, key).toBe('Code');
      expect(setting.scope, key).toBe('resource');
      expect(setting.enum[0], key).toBe('Code');
      if (setting.enum.length === 1) expect(setting.markdownDescription, key).toContain('cannot be changed');
      else expect(setting.enum, key).toEqual(['Code', 'Definition']);
    }
    expect(Object.values(settings).filter((setting) => setting.enum.length === 2).length).toBe(described.length);
  });
});

describe('the version a value names', () => {
  it('is Definition only for that value on a tool offered as one', () => {
    expect(versionOf('Definition', true)).toBe('Definition');
    expect(versionOf('Definition', false)).toBe('Code');
    expect(versionOf('Code', true)).toBe('Code');
  });

  it('is Code for a value the settings refuse', () => {
    for (const value of [undefined, null, '', 'definition', 'Both', 1, true, {}]) expect(versionOf(value, true)).toBe('Code');
  });
});
