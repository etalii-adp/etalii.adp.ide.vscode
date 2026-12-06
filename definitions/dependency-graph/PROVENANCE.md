# Where the files in this folder come from

They are the definition of one tool type, copied unchanged, byte for byte, from [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp) and [etalii-adp/etalii.adp.ide.standalone](https://github.com/etalii-adp/etalii.adp.ide.standalone), both licensed under the Apache License 2.0, as this repository is. Do not edit them, or this file, by hand: a correction goes to the repository a file came from and arrives with a newer copy.

- Refresh every folder with `npm run sync-definitions -- <path to etalii.adp> <path to etalii.adp.ide.standalone> [<etalii.adp ref>] [<standalone ref>]`; both refs default to `origin/develop`.
- Check the copies against this record, and `package.json` against the copies, with `npm run sync-definitions -- --check`.

| File | Repository | Path | Commit | SHA-256 |
|---|---|---|---|---|
| `dependency-graph.atd` | `etalii.adp` | `definitions/diagrams/dependency-graph.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `bef2eeefae964d63583d460172a63a069342615eb8542ca8cd96254cf60247b6` |
| `dependency-graph.dgr.atd` | `etalii.adp` | `definitions/diagrams/dependency-graph.dgr.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `4a894eeedc12807f3145f73d255d02e05c56df92f72e368a728d103ee90878f5` |
| `dependency-graph.dis` | `etalii.adp` | `definitions/diagrams/dependency-graph.dis` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `7fe01c5195b76fadc6d26cc6f0a15a1d406161de84f3060ddd345fc9ec1b8d6a` |
| `dependency-graph.fbl` | `etalii.adp.ide.standalone` | `src/diagrams/dependency-graph/backend/EtAlii.Adp.Diagram.DependencyGraph/dependency-graph.fbl` | `f4a034960687141ae6633b9607941ac4907b79d8` | `5810c940c1f28d7b7f2265a1804462241af686ca5edd7acd437d1f2966fb711b` |
| `dependency-graph.md` | `etalii.adp` | `definitions/diagrams/dependency-graph.md` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `be00c02c623dd86e068bd510329d680b5e0632492fd24643f11c2c913581aa1a` |
| `dependency-graph.notation.atd` | `etalii.adp` | `definitions/diagrams/dependency-graph.notation.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `59fda9696cdf750074b056e99d2e1ed49b3e474a21d5db02c45692033bb99291` |
