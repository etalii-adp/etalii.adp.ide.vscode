import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import type { DescribedRuntime, DescriptionFiles } from '../../../src/core/described/describedToolType';

// The runtime of the tool descriptions as the plug-in ships it, for the tests of the Definition versions: the
// WebAssembly that `npm run fetch-atd-lsp` unpacks into vendor/atd-lsp/, and a tool's description from definitions/.
export const root = join(__dirname, '..', '..', '..');

interface Tools { call(method: string, parameters: string): string }

/** A runtime of its own: nothing a test loads or reads is another test's. */
export function runtime(): DescribedRuntime {
  const wasm = createRequire(__filename)(join(root, 'vendor', 'atd-lsp', 'adp_atd_lsp.js')) as { WasmTools: new () => Tools };
  const tools = new wasm.WasmTools();
  return { call: (method, ...parameters) => JSON.parse(tools.call(method, JSON.stringify(parameters))) as unknown };
}

/** The description of the tool whose folder under definitions/ is `tool`, as the plug-in is delivered with it. */
export function description(tool: string): DescriptionFiles {
  const folder = join(root, 'definitions', tool);
  const files = Object.fromEntries(readdirSync(folder).filter((file) => file.endsWith('.atd')).map((file) => [file, readFileSync(join(folder, file), 'utf8')]));
  return { root: `${tool}.atd`, files };
}
