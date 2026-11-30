# Where the files under fixtures/atd/ come from

The tests of *Validate Tool Description* (`test/vscode/atd.test.ts`, etalii.adp spec 035, T136) read them.

| Here | From | Commit | Licence |
|---|---|---|---|
| `fixtures/atd/diagrams/mindmap.atd`, `mindmap.notation.atd`, `mindmap.freeplane.atd` and `conformance/mindmap/` | [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp), `definitions/diagrams/`: the mind map's description and its conformance cases, copied unchanged, byte for byte, from git objects | `85c7992778a50af0ac4482e5ae09e516fd89eeb2` | Apache-2.0 |
| `fixtures/atd/mindmap.validate.json` | the desktop host's result for that description: `atd validate --json mindmap.atd`, run in `fixtures/atd/diagrams/` with `atd` of the release [atd-v0.3.0](https://github.com/etalii-adp/etalii.adp.ide.desktop/releases/tag/atd-v0.3.0) (macos-arm64), the release `vendor/atd-lsp.lock` names | `41174f1a47ef42d8602232abe36aff04a50fa601` of etalii-adp/etalii.adp.ide.desktop | Apache-2.0 |

Both are replaced together when the lock moves to a later release: the description's commit is the one the desktop host vendored at the release's commit.
