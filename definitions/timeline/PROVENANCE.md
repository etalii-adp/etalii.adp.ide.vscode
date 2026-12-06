# Where the files in this folder come from

They are the definition of one tool type, copied unchanged, byte for byte, from [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp) and [etalii-adp/etalii.adp.ide.standalone](https://github.com/etalii-adp/etalii.adp.ide.standalone), both licensed under the Apache License 2.0, as this repository is. Do not edit them, or this file, by hand: a correction goes to the repository a file came from and arrives with a newer copy.

- Refresh every folder with `npm run sync-definitions -- <path to etalii.adp> <path to etalii.adp.ide.standalone> [<etalii.adp ref>] [<standalone ref>]`; both refs default to `origin/develop`.
- Check the copies against this record, and `package.json` against the copies, with `npm run sync-definitions -- --check`.

| File | Repository | Path | Commit | SHA-256 |
|---|---|---|---|---|
| `timeline.atd` | `etalii.adp` | `definitions/diagrams/timeline.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `6c1da11ced186331f67f0c579d543b6827b4f8e4808a9bffa065815b907459de` |
| `timeline.dis` | `etalii.adp` | `definitions/diagrams/timeline.dis` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `a5e3600fd63c573b3e82013647164ab46274c4e78faae8f15936f089ed3e3d1e` |
| `timeline.fbl` | `etalii.adp.ide.standalone` | `src/diagrams/timeline/backend/EtAlii.Adp.Diagram.Timeline/timeline.fbl` | `f4a034960687141ae6633b9607941ac4907b79d8` | `bee09c75b09d79e1a93329bf88f7202353cf310e0892424df28926c15fb62dc4` |
| `timeline.md` | `etalii.adp` | `definitions/diagrams/timeline.md` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `7f704c3b099f5f5885c6551c07dc2f95629d7caa06ac711150a4dc575941b907` |
| `timeline.notation.atd` | `etalii.adp` | `definitions/diagrams/timeline.notation.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `5a458f87bd5f703dbdad44a85247e15b0aafb7998cca97144f7c86f307435bd8` |
| `timeline.tml.atd` | `etalii.adp` | `definitions/diagrams/timeline.tml.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `e60327584fce6bccec3eafa8644178888de0702b93cfbbe3fdd10201c757d208` |
