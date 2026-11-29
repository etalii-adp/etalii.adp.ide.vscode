import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { describedToolType, type DescribedRuntime, type DescriptionFiles } from '../../../src/core/described/describedToolType';
import type { DiagramToolType, EditOutcome, Source } from '../../../src/core/frame/toolType';
import { toolTypesAt } from '../../../src/extension/toolTypes';

// The Definition version of a tool type over the runtime the plug-in ships (etalii.adp spec 095, T014): the causal
// loop diagram run from its tool description, in the frame's own contract, beside its Code version.
const root = join(__dirname, '..', '..', '..');
const glue = join(root, 'vendor', 'atd-lsp', 'adp_atd_lsp.js');

interface Tools { call(method: string, parameters: string): string }
const wasm = createRequire(__filename)(glue) as { WasmTools: new () => Tools };

function runtime(): DescribedRuntime {
  const tools = new wasm.WasmTools();
  return { call: (method, ...parameters) => JSON.parse(tools.call(method, JSON.stringify(parameters))) as unknown };
}

function description(tool: string): DescriptionFiles {
  const folder = join(root, 'definitions', tool);
  const files = Object.fromEntries(readdirSync(folder).filter((file) => file.endsWith('.atd')).map((file) => [file, readFileSync(join(folder, file), 'utf8')]));
  return { root: `${tool}.atd`, files };
}

const code = toolTypesAt(root).find((type) => type.origin === 'systems/causal-loop-diagram') as DiagramToolType;
const example = (name: string): Source => {
  const folder = join(root, 'examples', 'causal-loop-diagram', name);
  const registration = join(folder, `${name}.adp`);
  return { fileName: `${name}.cld`, text: readFileSync(join(folder, `${name}.cld`), 'utf8'), ...(existsSync(registration) ? { registration: readFileSync(registration, 'utf8') } : {}) };
};

function described(): DiagramToolType {
  const type = describedToolType(code, description('causal-loop-diagram'), runtime());
  if ('reason' in type) throw new Error(type.reason);
  return type;
}

/** `text` with an applied outcome's splices made, as the frame makes them: ranges of UTF-8 bytes, the last first. */
function spliced(text: string, outcome: EditOutcome): string {
  if (outcome.kind !== 'applied') throw new Error(JSON.stringify(outcome));
  let bytes = Buffer.from(text, 'utf8');
  for (const splice of [...outcome.splices].sort((a, b) => b.offset - a.offset)) bytes = Buffer.concat([bytes.subarray(0, splice.offset), Buffer.from(splice.text, 'utf8'), bytes.subarray(splice.offset + splice.length)]);
  return bytes.toString('utf8');
}

describe('the Definition version of a tool type', () => {
  it('is the same tool type to the frame: whose a file is, a new document and the exports are the Code version\'s', () => {
    const type = described();
    expect([type.origin, type.kind, type.page, type.displayName]).toEqual([code.origin, code.kind, code.page, code.displayName]);
    expect(type.claims).toEqual(code.claims);
    expect(type.claimed('a.cld', 'causal-loop 1\n')).toBe(code.claimed('a.cld', 'causal-loop 1\n'));
    expect(type.newDocument('a')).toBe(code.newDocument('a'));
    expect(type.exports).toEqual(code.exports);
    const source = example('reference');
    const offered = type.actions(source, []).map((action) => action.id);
    for (const offer of code.exports ?? []) expect(offered).toContain(`export:${offer.id}`);
    expect(type.edit(source, { kind: 'action', action: `export:${code.exports![0].id}` }, {}, false)).toEqual(code.edit(source, { kind: 'action', action: `export:${code.exports![0].id}` }, {}, false));
  });

  it('shows a document from its description: a scene, a toolbox, rows and actions', () => {
    const type = described();
    const source = example('reference');
    const scene = type.view(source, {});
    expect(scene.nodes.filter((node) => node.type === 'Variable').map((node) => node.labels[0]?.text).sort()).toEqual(['Births', 'Crowding', 'Deaths', 'Food per capita', 'Population', 'Sanitation']);
    expect(scene.edges.length).toBeGreaterThanOrEqual(8);
    expect(type.toolbox(source).map((entry) => entry.label)).toEqual(['Variable', 'Causal link', 'Feedback loop']);
    expect(type.fields(source, ['variable:births']).some((field) => field.value === 'Births')).toBe(true);
    expect(type.actions(source, ['variable:births']).length).toBeGreaterThan(0);
    expect(type.findings(source)).toEqual(expect.any(Array));
  });

  it('edits a document from its description: splices of the text, a question answered by the same request, a refusal', () => {
    const type = described();
    const source = example('reference');
    const renamed = type.edit(source, { kind: 'rename', id: 'variable:births', text: 'Births per year' }, {}, false);
    expect(spliced(source.text, renamed)).toContain('variable births "Births per year"');
    const asked = type.edit(source, { kind: 'action', action: 'causal-loop.add-link', id: 'variable:deaths' }, {}, false);
    expect(asked.kind).toBe('ask');
    const answered = type.edit(source, { kind: 'action', action: 'causal-loop.add-link', id: 'variable:deaths', params: { value: 'sanitation' } }, {}, false);
    expect(spliced(source.text, answered)).toContain('link deaths -> sanitation');
    expect(type.edit(source, { kind: 'action', action: 'causal-loop.no-such-action', id: 'variable:deaths' }, {}, false).kind).toBe('refused');
  });

  it('is not offered for a description that does not load, is another tool\'s, or fails in the runtime', () => {
    expect(describedToolType(code, { root: 'nowhere.atd', files: {} }, runtime())).toEqual({ reason: expect.stringContaining('nowhere.atd') });
    expect(describedToolType(code, description('timeline'), runtime())).toEqual({ reason: expect.stringContaining('generic/timeline') });
    const broken: DescribedRuntime = { call: () => { throw new Error('no runtime'); } };
    expect(describedToolType(code, description('causal-loop-diagram'), broken)).toEqual({ reason: expect.stringContaining('no runtime') });
  });

  it('answers with nothing, and says why, where the runtime fails on a document', () => {
    const calls = runtime();
    let fail = false;
    const type = describedToolType(code, description('causal-loop-diagram'), { call: (method, ...parameters) => { if (fail) throw new Error('it broke'); return calls.call(method, ...parameters); } });
    if ('reason' in type) throw new Error(type.reason);
    fail = true;
    const source = example('reference');
    expect(type.view(source, {})).toMatchObject({ nodes: [], edges: [], readOnly: true, notice: 'it broke' });
    expect(type.findings(source)).toEqual([{ rule: 'described.runtime', severity: 'error', message: 'it broke', line: 0 }]);
    expect(type.toolbox(source)).toEqual([]);
    expect(type.edit(source, { kind: 'rename', id: 'variable:births', text: 'x' }, {}, false)).toEqual({ kind: 'refused', sentence: 'it broke' });
  });
});
