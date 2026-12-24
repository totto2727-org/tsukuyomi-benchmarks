# Runtime source tokens

This is a model-dependent estimate of source size. It measures neither inference cost nor runtime performance. No inference or API calls are needed. Setup downloads a tokenizer package and a public dictionary. Counting is offline.

## Reproduce

From the repository root, prepare a Python 3.9+ environment once.

```sh
python3 -m venv _build/token-env
_build/token-env/bin/python -m pip install tiktoken==0.9.0
mkdir -p _build/dict
curl -fsSL https://openaipublic.blob.core.windows.net/encodings/cl100k_base.tiktoken -o _build/dict/cl100k_base.tiktoken
_build/token-env/bin/python -B -m unittest discover -s scripts -p test_source_tokens.py
```

After item 378, use a fresh results/latest.json from the same integrated checkout, including Ultra commit 643bc40. Run under the shared item 386 lock on the dedicated host. Publish only after success.

```sh
flock /tmp/harness386.duUbpt/slot.lock nice -n 15 _build/token-env/bin/python -B scripts/source_tokens.py results/latest.json --markdown > _build/source-tokens.md && mv _build/source-tokens.md results/SOURCE_TOKENS.md
```

Omit `--markdown` for JSON on stdout. Missing values are null. The script verifies tiktoken 0.9.0 and cl100k_base SHA-256 `223921b76ee99bde995b7ff738513eef100fb51d18c93597a113bcffe865b2a7`. It uses the ordinary-text pattern from that release's tiktoken_ext/openai_public.py.

## Scope

Only W1 pure CPU, W2 ADT memory, W3 buffer scan and W4 effect concurrency have reviewed source boundaries here. HTTP, CLI, Pokedex and compiler suites are outside this comparison. Blood supplies CLI adapters and has no comparable W1–W4 port. Its row stays N/A.

The [source manifest](source_tokens.py) gives inclusive line ranges, canonical target IDs and source hashes. Review ranges before updating any digest. Use one native implementation per language where available. Alternate backends reuse source and do not supply extra observations. TS plain and TS Effect are distinct implementations.

| Source    | Included code                                                                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tky       | tsukuyomi/workloads/workloads.tky including Tree, capabilities, layers and task helpers. Excludes the separate slab probe.                                 |
| Rust      | rust/src/main.rs including MOD, tree and resource guards                                                                                                   |
| Go        | go/main.go including the const block, mod32 for W3, tracker and errors                                                                                     |
| Haskell   | haskell/Main.hs including modVal and task types, excluding runW wrappers                                                                                   |
| MoonBit   | moonbit/bench/bench.mbt including mod_val and task state machine                                                                                           |
| TS plain  | typescript/src/plain.ts including referenced constants and local W4 helpers                                                                                |
| TS Effect | typescript/src/effect-bench.ts including referenced constants and W4 modules benchmark-invariant-error, compute-config, resource-tracker and task-rejected |
| Ultra     | ultra/main.ultra including fib, prime, tree routines and task. Excludes main and upstream fiber scheduler library.                                         |
| Blood     | No runtime source                                                                                                                                          |

Exclude module headers, imports, dependency code, generated files, build scripts, dispatch, printing and benchmark harnesses. Keep internal whitespace and comments in selected ranges. Read UTF-8 with LF normalization, concatenate selected lines in original order per file, encode each file separately and sum lengths. Each task includes its required shared definitions. Union uses unique source lines across all four tasks, so adding individual cells can overcount.

Each cell requires runtime.workloads verified true and the exact canonical checksum from scripts/schema.ts for both the candidate and tky. The report's expected checksum must also match. The baseline needs a comparable peer. Union requires all four matches for the same pair. Ratios divide source tokens by tky tokens for that column. Missing source or evidence yields N/A. Source hashes protect range boundaries but cannot establish when a report was generated.
