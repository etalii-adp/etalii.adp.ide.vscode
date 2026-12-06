# Where the files in this folder come from

They are the definition of one tool type, copied unchanged, byte for byte, from [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp) and [etalii-adp/etalii.adp.ide.standalone](https://github.com/etalii-adp/etalii.adp.ide.standalone), both licensed under the Apache License 2.0, as this repository is. Do not edit them, or this file, by hand: a correction goes to the repository a file came from and arrives with a newer copy.

- Refresh every folder with `npm run sync-definitions -- <path to etalii.adp> <path to etalii.adp.ide.standalone> [<etalii.adp ref>] [<standalone ref>]`; both refs default to `origin/develop`.
- Check the copies against this record, and `package.json` against the copies, with `npm run sync-definitions -- --check`.

| File | Repository | Path | Commit | SHA-256 |
|---|---|---|---|---|
| `mindmap.atd` | `etalii.adp` | `definitions/diagrams/mindmap.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `5eb62312d06026342e2c37e38b2869c73752a888bf7ad253fd5dbc2ff636da36` |
| `mindmap.dis` | `etalii.adp` | `definitions/diagrams/mindmap.dis` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `0d54cefce4412e7bf39afe23541395c2107ad88ee22acbfe3855ba3c98a8ed3a` |
| `mindmap.fbl` | `etalii.adp.ide.standalone` | `src/diagrams/mindmap/backend/EtAlii.Adp.Diagram.Mindmap/mindmap.fbl` | `f4a034960687141ae6633b9607941ac4907b79d8` | `7084f6804b7b009c724ea3d23af4db9531deda44f83e2929765e75b819b8054a` |
| `mindmap.freeplane.atd` | `etalii.adp` | `definitions/diagrams/mindmap.freeplane.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `99e0aa7a811a20154f1981e3626b616a4d04b2728013cd66d1fe37ed13853b0f` |
| `mindmap.md` | `etalii.adp` | `definitions/diagrams/mindmap.md` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `9e3bdfa0e6b84b1861d9629547f6280d6961aec8fb81f31b4ea82666c437ae12` |
| `mindmap.notation.atd` | `etalii.adp` | `definitions/diagrams/mindmap.notation.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `25872a437b0f5fcb04ddf5aafc1fbb4c4fb81b62ea4e49f32f6d2494a9008f16` |
