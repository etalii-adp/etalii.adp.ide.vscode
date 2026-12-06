# Where the files in this folder come from

They are the definition of one tool type, copied unchanged, byte for byte, from [etalii-adp/etalii.adp](https://github.com/etalii-adp/etalii.adp) and [etalii-adp/etalii.adp.ide.standalone](https://github.com/etalii-adp/etalii.adp.ide.standalone), both licensed under the Apache License 2.0, as this repository is. Do not edit them, or this file, by hand: a correction goes to the repository a file came from and arrives with a newer copy.

- Refresh every folder with `npm run sync-definitions -- <path to etalii.adp> <path to etalii.adp.ide.standalone> [<etalii.adp ref>] [<standalone ref>]`; both refs default to `origin/develop`.
- Check the copies against this record, and `package.json` against the copies, with `npm run sync-definitions -- --check`.

| File | Repository | Path | Commit | SHA-256 |
|---|---|---|---|---|
| `causal-loop-diagram.atd` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `08c0a49f645abfd1822ddf71b05607ebe10b353f4e41503e7e62022f5ecb7f3f` |
| `causal-loop-diagram.cld.atd` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram.cld.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `757c7eeb3623598ede704130d29bc3911d3527d953af97c360a3b20947b256da` |
| `causal-loop-diagram.dis` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram.dis` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `7618878d2c04e864210dc2b03378f51293d77be068d9c8b5aa69c113a9b7b2b2` |
| `causal-loop-diagram.fbl` | `etalii.adp.ide.standalone` | `src/diagrams/causal-loop-diagram/backend/EtAlii.Adp.Diagram.CausalLoopDiagram/causal-loop-diagram.fbl` | `f4a034960687141ae6633b9607941ac4907b79d8` | `8a7156489a6135c2a93d162e807ea068c83c45babcd240b5853fbc63680ac69b` |
| `causal-loop-diagram.md` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram.md` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `4436f21c0f26d9c6c1b6e3dba7089a23537e2c9d0b57f0608c6622e977235237` |
| `causal-loop-diagram.notation.atd` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram.notation.atd` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `4f498248e91667657d22957e4f44812c31f1bd76c2a85155075810aef0f428e8` |
| `llm-instructions.md` | `etalii.adp` | `definitions/diagrams/causal-loop-diagram/README.md` | `838cc53f8fda80243552ceedadb64dfb22081d29` | `f3bf384e9d0982f776a6fe545bc587f27d53ffd6514d9a47b76baaedfd4e5e30` |
