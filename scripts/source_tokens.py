"""Offline source-size comparison for verified runtime workloads."""
import argparse
import base64
import hashlib
import json
import re
from importlib.metadata import version
from pathlib import Path

import tiktoken

HASH = "223921b76ee99bde995b7ff738513eef100fb51d18c93597a113bcffe865b2a7"
EXPECTED = {
    "w1_pure_cpu": "872746227152",
    "w2_adt_memory": "397279225400",
    "w3_buffer_scan": "808221520636",
    "w4_effect_concurrency": "758682580898",
}
# Canonical runtime ID, source, shared lines, W1 to W4 (inclusive).
TARGETS = {
    "tky": ("tsukuyomi-native-c", "tsukuyomi/workloads/workloads.tky",
            "", "46-106", "5 110-144", "148-201", "7-42 225-301"),
    "Rust": ("rust-native", "rust/src/main.rs", "6", "8-56", "58-116", "118-135", "137-270"),
    "Go": ("go-native", "go/main.go", "11 12 14", "16-59", "61-112", "13 114-131", "133-231"),
    "Haskell": ("haskell-native", "haskell/Main.hs", "14-15", "21-54", "63-96", "105-136", "145-206"),
    "MoonBit": ("moonbit-native", "moonbit/bench/bench.mbt", "1-2", "4-47", "49-101", "103-120", "122-271"),
    "TS plain": ("ts-plain", "typescript/src/plain.ts", "1-23 25-34", "37-79", "81-129", "131-151", "153-266"),
    "TS Effect": ("ts-effect", "typescript/src/effect-bench.ts", "8-30 32-41", "44-86", "88-136", "138-158", "160-210"),
    "Ultra": ("ultra-native", "ultra/main.ultra", "", "1-30", "32-70", "72-86", "88-136"),
    "Blood": ("blood-native", None),
}
HELPERS = ["benchmark-invariant-error", "compute-config", "resource-tracker", "task-rejected"]


def tokenizer(path):
    payload = path.read_bytes()
    if version("tiktoken") != "0.9.0" or hashlib.sha256(payload).hexdigest() != HASH:
        raise ValueError("Expected tiktoken 0.9.0 and the pinned cl100k_base dictionary")
    # tiktoken 0.9.0 cl100k_base pre-tokenizer. Only ordinary text is encoded.
    return tiktoken.Encoding(
        name="cl100k_base",
        pat_str=r"""'(?i:[sdmt]|ll|ve|re)|[^\r\n\p{L}\p{N}]?+\p{L}++|\p{N}{1,3}+| ?[^\s\p{L}\p{N}]++[\r\n]*+|\s++$|\s*[\r\n]|\s+(?!\S)|\s""",
        mergeable_ranks={base64.b64decode(token): int(rank) for token, rank in
                         (line.split() for line in payload.splitlines())},
        special_tokens={},
    )


def indices(spec):
    for span in spec.split():
        ends = span.split("-")
        yield from range(int(ends[0]) - 1, int(ends[-1]))


def sources(name, tasks):
    _, filename, *ranges = TARGETS[name]
    if not filename:
        return []
    path = Path(filename)
    lines = path.read_text(encoding="utf8").splitlines(keepends=True)
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGESTS[filename]:
        raise ValueError(f"Review source ranges for {filename}")

    selected = {i for task in tasks for i in indices(ranges[task])}
    body = "".join(lines[i] for i in sorted(selected))
    for i in indices(ranges[0]):
        if name.startswith("TS"):
            constant = lines[i].split()[1]
            if not re.search(rf"\b{constant}\b", body):
                continue
        selected.add(i)
    files = ["".join(lines[i] for i in sorted(selected))]
    if name == "TS Effect" and 4 in tasks:
        for helper in HELPERS:
            code = path.with_name(helper + ".ts").read_text(encoding="utf8")
            files.append("".join(line for line in code.splitlines(True) if not line.startswith("import ")))
    if any(not code.strip() for code in files):
        raise ValueError(f"Empty source for {name}")
    return files


def compare(report, encoder):
    runtime = {row["id"]: row["workloads"] for row in report["runtime"]}
    if len(runtime) != len(report["runtime"]):
        raise ValueError("Duplicate runtime IDs")
    counts = {}
    groups = [(i,) for i in range(1, 5)] + [(1, 2, 3, 4)]
    for name, (target, *_) in TARGETS.items():
        verified = set()
        for i, (key, expected) in enumerate(EXPECTED.items(), 1):
            row = runtime.get(target, {}).get(key) or {}
            if (report["expected_checksums"].get(key) == expected
                    and row.get("verified") is True and row.get("checksum") == expected):
                verified.add(i)
        counts[name] = {}
        for tasks in groups:
            if not verified.issuperset(tasks) or (name != "tky" and tasks not in counts["tky"]):
                continue
            try:
                files = sources(name, tasks)
            except FileNotFoundError:
                continue
            if files:
                counts[name][tasks] = sum(len(encoder.encode_ordinary(code)) for code in files)
    common = set(counts["tky"]).intersection(
        group for name, values in counts.items() if name != "tky" for group in values
    )
    return {
        name: {label: ({"tokens": values[group], "ratio": values[group] / counts["tky"][group]}
                       if group in values and group in common else None)
               for label, group in zip([*EXPECTED, "union"], groups)}
        for name, values in counts.items()
    }


def markdown(data):
    lines = [
        "# Runtime source tokens", "",
        "Model-dependent source size estimate using tiktoken 0.9.0, cl100k_base (SHA-256 " + HASH + ").",
        "Cells show tokens and language/tky for matching verified checksums. N/A means missing, unsupported or unverified.",
        "Each task includes required helpers. Union counts shared lines once across all four tasks.",
        "Excludes imports, dispatch, harnesses, generated code and dependencies. See [scope](../scripts/source_tokens.md).",
        "", "| Source | W1 | W2 | W3 | W4 | Union |", "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name, row in data.items():
        cells = [f"{cell['tokens']} ({cell['ratio']:.3f}×)" if cell else "N/A" for cell in row.values()]
        lines.append("| " + " | ".join([name, *cells]) + " |")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("results", type=Path)
    parser.add_argument("--dictionary", type=Path, default=Path("_build/dict/cl100k_base.tiktoken"))
    parser.add_argument("--markdown", action="store_true")
    args = parser.parse_args()
    data = compare(json.loads(args.results.read_text()), tokenizer(args.dictionary))
    print(markdown(data) if args.markdown else json.dumps(data, indent=2))


DIGESTS = {
    "ultra/main.ultra": "99014dcd09f06d84346de731f0856ec08e4d37883ac754c4fea138ecbb544195",
    "tsukuyomi/workloads/workloads.tky": "8abfe4d987ea772e931127f8ed4a4442b2a59fdc645f00bbc3bb0748d1a6d361",
    "rust/src/main.rs": "365264e4c6c5d9507a69c281b1b03cdd8b66a65c7daa685f9ecf6ca665b33684",
    "go/main.go": "a742db31168191d88a76f2858d95796b921c8e85cf7bfa00405eb17d3d37369c",
    "haskell/Main.hs": "1f380be6b4453c4fe74fca73eeaea1448ff2406f96fdaff15f66fb9335c9e985",
    "moonbit/bench/bench.mbt": "d7af45d5ffb921942c5218eb1719928b0fdf0d81ab9b0f4b4d17044bb94050f7",
    "typescript/src/plain.ts": "f3e2f03a87ed1c11399922fe185c1ef89ae131a7f717bd7776021c42d4144b8b",
    "typescript/src/effect-bench.ts": "8cafcbe6a4177b78b3475b2873ecf1b577286b3af8d4a11c20b0a6b36cd37f76",
}

if __name__ == "__main__":
    main()
