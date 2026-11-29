# Where the files in this folder come from

They are the definition of one tool type, copied unchanged, byte for byte, from [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp) and [etalii-adp/etalii.adp.ide.standalone](https://github.com/etalii-adp/etalii.adp.ide.standalone), both licensed under the Apache License 2.0, as this repository is. Do not edit them, or this file, by hand: a correction goes to the repository a file came from and arrives with a newer copy.

- Refresh every folder with `npm run sync-definitions -- <path to etalii.adp> <path to etalii.adp.ide.standalone> [<etalii.adp ref>] [<standalone ref>]`; both refs default to `origin/develop`.
- Check the copies against this record, and `package.json` against the copies, with `npm run sync-definitions -- --check`.

| File | Repository | Path | Commit | SHA-256 |
|---|---|---|---|---|
| `mindmap.atd` | `etalii.adp` | `definitions/diagrams/mindmap.atd` | `558076a01e9b2afc38e1a801affc0fc62db7da61` | `5eb62312d06026342e2c37e38b2869c73752a888bf7ad253fd5dbc2ff636da36` |
| `mindmap.dis` | `etalii.adp` | `definitions/diagrams/mindmap.dis` | `558076a01e9b2afc38e1a801affc0fc62db7da61` | `1af14569bdef4d3e1ea34e409b95662fd959ccfa14b3563f8dd8faad2d652721` |
| `mindmap.fbl` | `etalii.adp.ide.standalone` | `src/diagrams/mindmap/backend/EtAlii.Adp.Diagram.Mindmap/mindmap.fbl` | `30fa033bb8e9ed6d660b09f1b0ab3c9d82164972` | `7084f6804b7b009c724ea3d23af4db9531deda44f83e2929765e75b819b8054a` |
| `mindmap.freeplane.atd` | `etalii.adp` | `definitions/diagrams/mindmap.freeplane.atd` | `558076a01e9b2afc38e1a801affc0fc62db7da61` | `99e0aa7a811a20154f1981e3626b616a4d04b2728013cd66d1fe37ed13853b0f` |
| `mindmap.md` | `etalii.adp` | `definitions/diagrams/mindmap.md` | `558076a01e9b2afc38e1a801affc0fc62db7da61` | `9e3bdfa0e6b84b1861d9629547f6280d6961aec8fb81f31b4ea82666c437ae12` |
| `mindmap.notation.atd` | `etalii.adp` | `definitions/diagrams/mindmap.notation.atd` | `558076a01e9b2afc38e1a801affc0fc62db7da61` | `25872a437b0f5fcb04ddf5aafc1fbb4c4fb81b62ea4e49f32f6d2494a9008f16` |
