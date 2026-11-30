import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { describedToolType } from '../../../src/core/described/describedToolType';
import type { Action, DiagramToolType, EditOutcome, EditRequest, Field, Source } from '../../../src/core/frame/toolType';
import type { Scene, SceneLabel } from '../../../src/core/scene/scene';
import { toolTypesAt } from '../../../src/extension/toolTypes';
import { filesUnder } from '../files';
import { description, root, runtime } from './runtime';

// A tool's Definition version held to its Code version (etalii.adp spec 095, FR-018, research R8), for every tool
// definitions/described.json names and every example of it: the findings, the toolbox, the actions and the rows of
// the document and of every element, what the scene draws, opening without an edit, and the tool's script of edits
// (edits/<tool>.json), made by each version and by the two in turn. What differs is told by a name; a difference is
// left open only by listing its name in listed/<tool>.json with its reason. A name that is not listed fails, and so
// does a listed one that no longer occurs.

interface Listed { readonly name: string; readonly reason: string }
/** One edit of a script: the request, whether it is confirmed, the answer to what it asks, and the name of the difference it is listed under where the two versions write otherwise. */
interface Step { readonly request: EditRequest & { readonly entryIndex?: number }; readonly confirmed?: boolean; readonly answer?: string; readonly differs?: string }
interface Script { readonly example: string; readonly steps: readonly Step[] }

const delivered = (JSON.parse(readFileSync(join(root, 'definitions', 'described.json'), 'utf8')) as { described: string[] }).described;
const types = toolTypesAt(root);

/** The tool type whose definition is in the folder `tool`: the one its specification's origin names. */
function codeOf(tool: string): DiagramToolType {
  const folder = join(root, 'definitions', tool);
  const specification = readdirSync(folder).find((file) => /\.(dis|des)$/.test(file))!;
  const origin = (JSON.parse(readFileSync(join(folder, specification), 'utf8')) as { language: { origin: string } }).language.origin;
  return types.find((type) => type.origin === origin) as DiagramToolType;
}

/** Every example document of a tool type, each with its registration where it has one beside it. */
function examplesOf(code: DiagramToolType): Source[] {
  const found: Source[] = [];
  for (const path of filesUnder(join(root, 'examples'), ...code.claims.flatMap((claim) => claim.extensions.map((extension) => `.${extension}`)))) {
    const text = readFileSync(path, 'utf8');
    if (!code.claimed(basename(path), text)) continue;
    const registration = path.slice(0, -extname(path).length) + '.adp';
    found.push({ fileName: basename(path), text, ...(existsSync(registration) ? { registration: readFileSync(registration, 'utf8') } : {}) });
  }
  return found;
}

const centre = (box: { x: number; y: number; width: number; height: number }): [number, number] => [box.x + box.width / 2, box.y + box.height / 2];
const near = (a: readonly number[], b: readonly number[], within: number): boolean => a.every((value, index) => Math.abs(value - b[index]) <= within);
const texts = (labels: readonly SceneLabel[] | undefined): string[] => (labels ?? []).map((label) => label.text).sort();

/** The names of what differs between the two versions on one document, each once. */
function differences(code: DiagramToolType, definition: DiagramToolType, source: Source): Set<string> {
  const found = new Set<string>();
  const same = (name: string, a: unknown, b: unknown): void => { if (JSON.stringify(a) !== JSON.stringify(b)) found.add(name); };
  same('findings', code.findings(source), definition.findings(source));
  // An entry of the toolbox is told by what a person sees of it; its id is each version's own.
  const [box, described] = [code.toolbox(source), definition.toolbox(source)];
  same('toolbox', box.map(({ label, icon, description: says }) => [label, icon, says]), described.map(({ label, icon, description: says }) => [label, icon, says]));
  same('toolbox-ids', box.map((entry) => entry.id), described.map((entry) => entry.id));
  const [scene, drawn]: [Scene, Scene] = [code.view(source, {}), definition.view(source, {})];
  same('scene:nodes', scene.nodes.map((node) => node.id).sort(), drawn.nodes.map((node) => node.id).sort());
  same('scene:edges', scene.edges.filter((edge) => edge.hidden === undefined).map((edge) => edge.id).sort(), drawn.edges.map((edge) => edge.id).sort());
  const offered = (type: DiagramToolType, selection: readonly string[]): Action[] => type.actions(source, selection);
  const rows = (type: DiagramToolType, selection: readonly string[]): Field[] => type.fields(source, selection);
  same('actions:document', offered(code, []), offered(definition, []));
  same('fields:document', rows(code, []), rows(definition, []));
  for (const node of scene.nodes) {
    const other = drawn.nodes.find((one) => one.id === node.id);
    if (other === undefined) continue;
    same(`actions:${node.type}`, offered(code, [node.id]), offered(definition, [node.id]));
    same(`fields:${node.type}`, rows(code, [node.id]), rows(definition, [node.id]));
    same(`node-labels:${node.type}`, texts(node.labels), texts(other.labels));
    if (!near(centre(node.box), centre(other.box), 1)) found.add(`node-place:${node.type}`);
    if (!near([node.box.width, node.box.height], [other.box.width, other.box.height], 1)) found.add(`node-size:${node.type}`);
    same(`node-drawn:${node.type}`, [node.shape.kind === 'none', node.parts.length], [other.shape.kind === 'none', other.parts.length]);
    same(`node-style:${node.type}`, [node.style.fill, node.style.stroke], [other.style.fill, other.style.stroke]);
    same(`node-gestures:${node.type}`, [node.movable, node.resizable, node.connectable, node.deletable, node.selectable], [other.movable, other.resizable, other.connectable, other.deletable, other.selectable]);
  }
  for (const edge of scene.edges) {
    const other = drawn.edges.find((one) => one.id === edge.id);
    if (other === undefined) continue;
    same(`actions:${edge.type}`, offered(code, [edge.id]), offered(definition, [edge.id]));
    same(`fields:${edge.type}`, rows(code, [edge.id]), rows(definition, [edge.id]));
    same(`edge-ends:${edge.type}`, [edge.source, edge.target, edge.sourceMarker, edge.targetMarker], [other.source, other.target, other.sourceMarker, other.targetMarker]);
    same(`edge-stroke:${edge.type}`, edge.stroke, other.stroke);
    same(`edge-labels:${edge.type}`, texts(edge.labels), texts(other.labels));
    same(`edge-marks:${edge.type}`, (edge.midMarkers ?? []).length, (other.midMarkers ?? []).length);
  }
  return found;
}

/** A document as the frame holds it, changed by what an outcome applies. */
function applied(source: Source, outcome: EditOutcome): Source {
  if (outcome.kind !== 'applied') throw new Error(`not applied: ${JSON.stringify(outcome)}`);
  let bytes = Buffer.from(source.text, 'utf8');
  for (const splice of [...outcome.splices].sort((a, b) => b.offset - a.offset)) bytes = Buffer.concat([bytes.subarray(0, splice.offset), Buffer.from(splice.text, 'utf8'), bytes.subarray(splice.offset + splice.length)]);
  const { registration: before, ...rest } = source;
  const registration = outcome.registration === undefined ? before : outcome.registration ?? undefined;
  return { ...rest, text: bytes.toString('utf8'), ...(registration === undefined ? {} : { registration }) };
}

/**
 * One step of a script made by a version, as the frame makes it: a toolbox entry is named by its place in that
 * version's toolbox, and a request that asks first is made again with the step's answer under the name the version
 * asked for it by. What it asked, when it asked, is given with the document.
 */
function made(type: DiagramToolType, source: Source, step: Step): { readonly source: Source; readonly asked?: EditOutcome } {
  const { entryIndex, ...request } = step.request;
  const first = (request.kind === 'drop' && entryIndex !== undefined ? { ...request, entry: type.toolbox(source)[entryIndex].id } : request) as EditRequest;
  const outcome = type.edit(source, first, {}, step.confirmed ?? false);
  if (outcome.kind !== 'ask' || step.answer === undefined) return { source: applied(source, outcome) };
  const answered = { ...first, params: { [outcome.fields[0].param]: step.answer } } as EditRequest;
  return { source: applied(source, type.edit(source, answered, {}, step.confirmed ?? false)), asked: outcome };
}

const unix = (text: string | undefined): string | undefined => text?.replaceAll('\r\n', '\n');

/**
 * What a version left of a step, with the ids it gave to what the step made told apart from the text: an id that
 * is drawn after the step and was not before is written as its place among them, since each version mints its own.
 */
function told(type: DiagramToolType, before: Source, after: Source): { readonly text: string; readonly registration: string | undefined } {
  const ids = (source: Source): string[] => { const scene = type.view(source, {}); return [...scene.nodes.map((node) => node.id), ...scene.edges.map((edge) => edge.id)]; };
  const known = new Set(ids(before));
  const minted = ids(after).filter((id) => !known.has(id) && !before.text.includes(id)).sort((a, b) => after.text.indexOf(a) - after.text.indexOf(b));
  const masked = (text: string | undefined): string | undefined => minted.reduce((masking, id, index) => masking?.replaceAll(id, `<new ${index + 1}>`), text);
  return { text: masked(after.text)!, registration: unix(masked(after.registration)) };
}

/**
 * The names of what differs while the tool's script of edits is made by each version from the same document, each
 * once; the two documents are then both the Code version's, so that one difference is not counted at every step
 * after it. `turns` has the Definition version make every other step on the Code version's document instead, and
 * holds the findings each version has on what the other wrote.
 */
function scriptDifferences(code: DiagramToolType, definition: DiagramToolType, start: Source, script: Script, turns: boolean): Set<string> {
  const found = new Set<string>();
  let current = start;
  script.steps.forEach((step, index) => {
    const what = `step ${index + 1}: ${JSON.stringify(step.request)}`;
    if (turns) expect(definition.findings(current), `the findings before ${what}`).toEqual(code.findings(current));
    const byCode = made(code, current, step);
    const byDefinition = made(definition, current, step);
    const [left, right] = [told(code, current, byCode.source), told(definition, current, byDefinition.source)];
    if (step.differs !== undefined) {
      // A step that is listed as differing is held to differ: one that no longer does is to be unlisted.
      if (right.text !== left.text || right.registration !== left.registration) found.add(step.differs);
    } else {
      expect(right.text, what).toBe(left.text);
      expect(right.registration, what).toBe(left.registration);
    }
    if (byDefinition.source.registration !== byCode.source.registration && unix(byDefinition.source.registration) === unix(byCode.source.registration)) found.add('registration-newline');
    const forms = [byCode.asked, byDefinition.asked].map((asked) => (asked?.kind === 'ask' ? [asked.title, asked.confirmLabel, asked.fields.map((field) => [field.label, field.initial])] : undefined));
    if (JSON.stringify(forms[0]) !== JSON.stringify(forms[1])) found.add('ask-form');
    current = turns && index % 2 === 0 && step.differs === undefined ? { ...byDefinition.source, ...(byCode.source.registration === undefined ? {} : { registration: byCode.source.registration }) } : byCode.source;
  });
  expect(current.text).not.toBe(start.text);
  return found;
}

describe.each(delivered)('the Definition version of %s', (tool) => {
  const code = codeOf(tool);
  const loaded = describedToolType(code, description(tool), runtime());
  if ('reason' in loaded) throw new Error(loaded.reason);
  const definition = loaded;
  const examples = examplesOf(code);
  const listed = JSON.parse(readFileSync(join(__dirname, 'listed', `${tool}.json`), 'utf8')) as Listed[];
  const script = JSON.parse(readFileSync(join(__dirname, 'edits', `${tool}.json`), 'utf8')) as Script;
  const start = examples.find((example) => example.fileName === script.example)!;

  it('has examples, a script of twenty edits or more, and a reason for every listed difference', () => {
    expect(examples.length).toBeGreaterThan(0);
    expect(start).toBeDefined();
    expect(script.steps.length).toBeGreaterThanOrEqual(20);
    for (const one of listed) expect(one.reason.length, one.name).toBeGreaterThan(20);
  });

  it('shows, offers and writes what the Code version does, but for the differences listed, each of which occurs', { timeout: 300_000 }, () => {
    const found = scriptDifferences(code, definition, start, script, false);
    for (const example of examples) for (const name of differences(code, definition, example)) found.add(name);
    expect([...found].sort()).toEqual(listed.map((one) => one.name).sort());
  });

  it('gives the same answers twice: looking at a document changes nothing of it', { timeout: 120_000 }, () => {
    for (const example of examples) {
      const first = JSON.stringify([definition.view(example, {}), definition.findings(example)]);
      expect(JSON.stringify([definition.view(example, {}), definition.findings(example)])).toBe(first);
    }
  });

  it('and the two versions in turn on one document give what the Code version alone gives, with its findings', () => {
    scriptDifferences(code, definition, start, script, true);
  });
});

describe('the tools delivered as their Definition version', () => {
  it('are folders of definitions/ with a description', () => {
    for (const tool of delivered) expect(existsSync(join(root, 'definitions', tool, `${tool}.atd`)), tool).toBe(true);
  });
});
