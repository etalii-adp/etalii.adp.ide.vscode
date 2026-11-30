import * as vscode from 'vscode';
import type { FromToolbox, ToToolbox } from '../core/frame/protocol';
import type { Tools, OpenTool } from './toolEditor';
import { webviewHtml } from './webviewHtml';
import { noEntries, readOnlyEntries } from '../core/frame/panels';
import { versionMark } from '../core/described/versions';

const nothingOpen = 'Open a diagram or a designer to see what can be added to it.';

/**
 * The ADP Toolbox: a view of its own, which the user can drag wherever Visual Studio Code puts views,
 * showing the entries of whichever diagram has the focus. An entry is dragged onto the canvas, or
 * added at the centre of what the canvas shows with a click, Enter or Space.
 */
export class ToolboxView implements vscode.WebviewViewProvider {
  static readonly viewId = 'etalii.adp.toolbox';
  private view: vscode.WebviewView | undefined;

  constructor(private readonly context: vscode.ExtensionContext, private readonly tools: Tools) {
    context.subscriptions.push(tools.onDidChange(() => this.show()));
  }

  static register(context: vscode.ExtensionContext, tools: Tools): vscode.Disposable {
    return vscode.window.registerWebviewViewProvider(ToolboxView.viewId, new ToolboxView(context, tools), { webviewOptions: { retainContextWhenHidden: true } });
  }

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.joinPath(this.context.extensionUri, 'dist')] };
    view.webview.html = webviewHtml(view.webview, this.context.extensionUri, 'toolbox', 'ADP Toolbox');
    view.webview.onDidReceiveMessage((message: FromToolbox) => this.receive(message));
    view.onDidDispose(() => {
      this.view = undefined;
    });
  }

  private show(): void {
    // Which version of its tool the active document is open with, where it is not the Code version (etalii.adp spec 095, FR-007).
    if (this.view) this.view.description = versionMark(this.tools.active?.version);
    void this.view?.webview.postMessage(entriesOf(this.tools.active));
  }

  private receive(message: FromToolbox): void {
    if (message.type === 'ready') {
      this.show();
      return;
    }
    const active = this.tools.active;
    if (active && !active.readOnly) active.post({ v: 2, type: 'addAtCentre', entry: message.entry });
  }
}

/** The entries for the active diagram, or the sentence that says why there are none. */
export function entriesOf(active: OpenTool | undefined): ToToolbox {
  if (!active) return { v: 2, type: 'entries', entries: [], empty: nothingOpen };
  if (active.readOnly || active.lastView?.readOnly) return { v: 2, type: 'entries', entries: [], empty: readOnlyEntries(active.type) };
  const entries = active.type.toolbox(active.source);
  return entries.length === 0 ? { v: 2, type: 'entries', entries, empty: noEntries(active.type) } : { v: 2, type: 'entries', entries };
}
