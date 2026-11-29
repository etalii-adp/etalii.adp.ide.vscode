// The Definition version of a tool type (etalii.adp spec 095, research R2 and R5): the frame's contract answered
// from the tool's ADP tool description by the runtime the desktop host runs it with, which this plug-in ships as
// WebAssembly. What a person sees and does in the editor (the findings, the scene, the toolbox, the rows, the
// actions and every edit) is a call of that runtime. What says whose a file is and what the host reads of one from
// outside its tool (the claims, a new document, the exports, the links index, the related files) is the Code
// version's, since it must not differ by version. Nothing here knows a tool type.

import type { Scene } from '../scene/scene';
import { exportAction, exportOf, type Action, type DiagramToolType, type EditOutcome, type EditRequest, type Field, type Finding, type Source, type ToolboxEntry, type ViewOptions } from '../frame/toolType';

/** The runtime of the tool descriptions: one call by its name with its arguments, answered at once (`contracts/described-tool.md`). */
export interface DescribedRuntime {
  call(method: string, ...parameters: readonly unknown[]): unknown;
}

/** A tool description as the plug-in is delivered with it: the name of its root file, and every file's text by its name. */
export interface DescriptionFiles {
  readonly root: string;
  readonly files: Readonly<Record<string, string>>;
}

/** A tool type whose Definition version cannot be offered, and why. */
export interface NotDescribed {
  readonly reason: string;
}

interface Loaded {
  readonly handle: string;
  readonly origin: string;
  readonly kind: string;
  readonly missing: readonly string[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
/** The sentence of an answer that is an error; undefined for any other answer. */
const errorOf = (answer: unknown): string | undefined => (isObject(answer) && typeof answer.error === 'string' ? answer.error : undefined);

/** What a document is to the runtime: its texts. */
function sourceOf(source: Source): Record<string, unknown> {
  return { fileName: source.fileName, text: source.text, ...(source.registration === undefined ? {} : { registration: source.registration }) };
}

/** A scene with nothing on it, and why. */
const emptyScene = (notice: string): Scene => ({ viewpoint: '', system: 'canvas', nodes: [], edges: [], filtered: [], findings: [], readOnly: true, notice });

/**
 * The Definition version of `code`'s tool type, run from `description` by `runtime`; or why it cannot be offered: a
 * description that does not load, that is another tool type's, or that needs what the runtime does not provide.
 */
export function describedToolType(code: DiagramToolType, description: DescriptionFiles, runtime: DescribedRuntime): DiagramToolType | NotDescribed {
  let answer: unknown;
  try {
    answer = runtime.call('load', description);
  } catch (error) {
    return { reason: `The tool description ${description.root} could not be loaded: ${error instanceof Error ? error.message : String(error)}` };
  }
  const failed = errorOf(answer);
  if (failed !== undefined) return { reason: failed };
  const loaded = isObject(answer) && isObject(answer.tool) ? (answer.tool as unknown as Loaded) : undefined;
  if (loaded === undefined) return { reason: `The tool description ${description.root} could not be loaded.` };
  if (loaded.origin !== code.origin) return { reason: `The tool description ${description.root} is of ${loaded.origin}, not of ${code.origin}.` };
  if (loaded.kind !== code.kind) return { reason: `The tool description ${description.root} describes a ${loaded.kind}, and this tool is a ${code.kind}.` };
  if (loaded.missing.length > 0) return { reason: `The tool description ${description.root} needs what this extension does not provide: ${loaded.missing.join('; ')}` };

  const tool = loaded.handle;
  /** One call on a document; an error, or a runtime that fails, is `undefined`, with its sentence handed to `said`. */
  const ask = (method: string, source: Source, said: (sentence: string) => void, ...rest: readonly unknown[]): unknown => {
    try {
      const given = runtime.call(method, tool, sourceOf(source), ...rest);
      const sentence = errorOf(given);
      if (sentence === undefined) return given;
      said(sentence);
    } catch (error) {
      said(error instanceof Error ? error.message : String(error));
    }
    return undefined;
  };
  const silent = (): void => undefined;
  const exporting = (code.exports ?? []).map((offer): Action => ({ id: exportAction(offer.id), label: offer.label, enabled: true }));

  return {
    // Whose a file is, and what is read of one from outside its tool: the tool type's, whatever version runs it.
    origin: code.origin,
    kind: code.kind,
    page: code.page,
    displayName: code.displayName,
    claims: code.claims,
    claimed: (fileName, text) => code.claimed(fileName, text),
    suggests: (fileName, text) => code.suggests(fileName, text),
    ...(code.related === undefined ? {} : { related: (source: Source) => code.related!(source) }),
    ...(code.folderFiles === undefined ? {} : { folderFiles: (paths: readonly string[]) => code.folderFiles!(paths) }),
    ...(code.retargeted === undefined ? {} : { retargeted: (source: Source, moved: (file: string) => string | undefined) => code.retargeted!(source, moved) }),
    ...(code.indexed === undefined ? {} : { indexed: (source: Source) => code.indexed!(source) }),
    newDocument: (name) => code.newDocument(name),
    newRegistration: (text, name) => code.newRegistration(text, name),
    ...(code.exports === undefined ? {} : { exports: code.exports }),
    ...(code.exported === undefined ? {} : { exported: (source: Source, id: string, options: ViewOptions, moment: Date) => code.exported!(source, id, options, moment) }),
    restoreRegistration: (snapshot, current) => code.restoreRegistration(snapshot, current),

    // What a person sees and does: the description's.
    findings(source: Source): Finding[] {
      const problems: Finding[] = [];
      const found = ask('findings', source, (sentence) => problems.push({ rule: 'described.runtime', severity: 'error', message: sentence, line: 0 }));
      return Array.isArray(found) ? (found as Finding[]) : problems;
    },
    view(source: Source, options: ViewOptions): Scene {
      let notice = 'This document cannot be shown.';
      const scene = ask('view', source, (sentence) => { notice = sentence; }, options);
      return isObject(scene) ? (scene as unknown as Scene) : emptyScene(notice);
    },
    toolbox(source: Source): ToolboxEntry[] {
      const entries = ask('toolbox', source, silent);
      return Array.isArray(entries) ? (entries as ToolboxEntry[]) : [];
    },
    fields(source: Source, selection: readonly string[]): Field[] {
      const rows = ask('fields', source, silent, selection);
      return Array.isArray(rows) ? (rows as Field[]) : [];
    },
    actions(source: Source, selection: readonly string[], options?: ViewOptions): Action[] {
      const offered = ask('actions', source, silent, selection, options ?? {});
      // An export is the tool type's, offered on the document as the Code version offers it.
      return [...(Array.isArray(offered) ? (offered as Action[]) : []), ...(selection.length === 0 ? exporting : [])];
    },
    edit(source: Source, request: EditRequest, options: ViewOptions, confirmed: boolean): EditOutcome {
      if (request.kind === 'action' && exportOf(request.action) !== undefined) return code.edit(source, request, options, confirmed);
      let sentence = 'This could not be done.';
      const outcome = ask('edit', source, (said) => { sentence = said; }, request, options, confirmed);
      if (!isObject(outcome) || typeof outcome.kind !== 'string') return { kind: 'refused', sentence };
      // A request that only checks its values writes nothing: what would be applied is an applied outcome of no splice.
      const checks = (request.kind === 'action' || request.kind === 'drop') && request.check === true;
      return checks && outcome.kind === 'applied' ? { kind: 'applied', splices: [] } : (outcome as unknown as EditOutcome);
    },
  };
}
