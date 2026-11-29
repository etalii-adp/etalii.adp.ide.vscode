import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import type { DescribedRuntime } from '../core/described/describedToolType';

/** The described tools of the WebAssembly the plug-in ships: a call by its name with its arguments as JSON text, answered as JSON text. */
interface WasmTools {
  call(method: string, parameters: string): string;
}

/**
 * The runtime of the tool descriptions (etalii.adp spec 095, research R2): the WebAssembly build of the desktop host's
 * runtime that `npm run fetch-atd-lsp` unpacks into vendor/atd-lsp/, loaded in the extension host itself, since the
 * frame asks a tool type at once and the language server's worker answers later. It is the same file the `.atd`
 * language support runs. Undefined, with why, when the package has no such file, or one from before the described
 * tools: every tool is then its Code version.
 */
export function describedRuntime(extensionPath: string): DescribedRuntime | { readonly reason: string } {
  const glue = join(extensionPath, 'vendor', 'atd-lsp', 'adp_atd_lsp.js');
  if (!existsSync(glue)) return { reason: 'This build of the extension has no runtime for tool descriptions.' };
  try {
    const loaded = createRequire(__filename)(glue) as { WasmTools?: new () => WasmTools };
    if (loaded.WasmTools === undefined) return { reason: 'The runtime this build of the extension ships does not run tool descriptions yet.' };
    const tools = new loaded.WasmTools();
    return { call: (method, ...parameters) => JSON.parse(tools.call(method, JSON.stringify(parameters))) as unknown };
  } catch (error) {
    return { reason: `The runtime for tool descriptions could not be started: ${error instanceof Error ? error.message : String(error)}` };
  }
}
