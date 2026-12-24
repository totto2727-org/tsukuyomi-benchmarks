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
    runtime = {row["id"]: row["workloads"] for row in report.get("runtime") or []}
    if len(runtime) != len(report.get("runtime") or []):
        raise ValueError("Duplicate runtime IDs")
    counts = {}
    groups = [(i,) for i in range(1, 5)] + [(1, 2, 3, 4)]
    for name, (target, *_) in TARGETS.items():
        verified = set()
        for i, (key, expected) in enumerate(EXPECTED.items(), 1):
            row = runtime.get(target, {}).get(key) or {}
            if ((report.get("expected_checksums") or {}).get(key) == expected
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


# Each entry is a report ID, source file and inclusive source ranges.
SERVER = {
    "tky": ("tsukuyomi", "http_bench/tky_server/main.tky", "13-35 70-73"),
    "Rust": ("rust", "http_bench/rust_http/src/main.rs", "20-25 49-50 73-98"),
    "Go": ("go", "http_bench/go_http/main.go", "21-32 35-56 63"),
    "TS plain": ("ts-plain", "http_bench/ts_http/plain-server.ts", "10-14 16 24-36 45-55 62-69"),
    "TS Effect": ("ts-effect", "http_bench/ts_http/effect-server.ts", "12-16 18 30-47 70-71"),
}
CLIENT = {
    "tky": ("tsukuyomi", "http_bench/tky_client/main.tky", "13-29 45-46"),
    "Rust": ("rust", "http_bench/rust_http/src/main.rs", "20-25 238-243 247-248"),
    "Go": ("go", "http_bench/go_http/main.go", "21-25 145-146 150 154-155"),
    "TS plain": ("ts-plain", "http_bench/ts_http/plain-client.ts", "8-10 21-26 51-58 65-73 76 95 97"),
    "TS Effect": ("ts-effect", "http_bench/ts_http/effect-client.ts", "10-12 23-29 51-58 64-72 75 100 102-107"),
}
FILTER = {
    "tky": ("tsukuyomi-pokedex-native", "pokedex_bench/tky_app/main.tky", "3-11 85-116"),
    "Rust": ("nsh-v060-rust", "pokedex_bench/nsh_app/src/main.rs", "1-28"),
}
LOADS = {(1, 250), (8, 600), (32, 1000), (128, 1600)}


def http_verified(row):
    for key, protocol in (("http1", "HTTP/1.1"), ("http2", "HTTP/2")):
        points = row.get(key) or []
        if len(points) != len(LOADS) or {
            (p.get("concurrency"), p.get("total_requests")) for p in points
        } != LOADS:
            return False
        if any(p.get("checksum_verified") is not True or p.get("error_rate_pct") != 0
               or p.get("negotiated_protocol") != protocol for p in points):
            return False
    return True


def reviewed_files(entries):
    selected = {}
    for _, filename, ranges in entries:
        selected.setdefault(filename, set()).update(indices(ranges))
    for filename, numbers in selected.items():
        payload = Path(filename).read_bytes()
        if filename == FILTER["Rust"][1]:
            # The render-count constant above this block varies between revisions.
            start = payload.index(b"#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]")
            payload = payload[start:payload.index(b"\n\nstatic STATE_CMDS", start) + 1]
        if hashlib.sha256(payload).hexdigest() != DIGESTS[filename]:
            raise ValueError(f"Review source ranges for {filename}")
        lines = payload.decode("utf8").splitlines(keepends=True)
        yield "".join(lines[i] for i in sorted(numbers))


def eligible(rows, manifest, verified):
    result = {}
    for name, entry in manifest.items():
        matches = [row for row in rows if row.get("id") == entry[0]]
        if len(matches) == 1 and verified(matches[0]):
            result[name] = [entry]
    return result


def other_tasks(report, encoder):
    http = report.get("http") or {}
    dex = report.get("pokedex") or {}
    servers = eligible(http.get("servers") or [], SERVER, http_verified)
    clients = eligible(http.get("clients") or [], CLIENT, http_verified)
    tasks = {
        "http_server": servers,
        "http_client": clients,
        "http_union": {name: servers[name] + clients[name] for name in servers.keys() & clients.keys()},
        "pokedex_filter": eligible(dex.get("targets") or [], FILTER,
                                   lambda row: dex.get("dataset_items") == 151 and row.get("verified") is True),
    }
    data = {name: dict.fromkeys(tasks) for name in TARGETS}
    for key, candidates in tasks.items():
        if "tky" not in candidates or len(candidates) < 2:
            continue
        counts = {}
        for name, entries in candidates.items():
            try:
                counts[name] = sum(len(encoder.encode_ordinary(code)) for code in reviewed_files(entries))
            except FileNotFoundError:
                continue
        if "tky" in counts and len(counts) >= 2:
            for name, count in counts.items():
                data[name][key] = {"tokens": count, "ratio": count / counts["tky"]}
    return data


def markdown(data):
    lines = [
        "# Runtime source tokens", "",
        "Model-dependent source size estimate using tiktoken 0.9.0, cl100k_base (SHA-256 " + HASH + ").",
        "Cells show tokens and language/tky for matching verified checksums. N/A means missing, unsupported or unverified.",
        "Each task includes required helpers. Union counts shared lines once across all four tasks.",
        "Excludes imports, dispatch, harnesses, generated code and dependencies. See [scope](../scripts/source_tokens.md).",
        "", "| Source | W1 | W2 | W3 | W4 | Union |", "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    append_rows(lines, data, [*EXPECTED, "union"])
    lines.extend([
        "", "## Other verified source components", "",
        "HTTP covers item responses and validation across both protocols. Union counts shared payload types once.",
        "Pokédex covers search and type filtering on the 151-record fixture. These are partial implementation sizes.",
        "CLI and regex adapters lack reviewed implementation boundaries and are excluded for all languages. Compare only identical task sets within each column. There is no cross-suite total.", "",
        "| Source | HTTP server | HTTP client | HTTP union | Pokédex filter |",
        "| --- | ---: | ---: | ---: | ---: |",
    ])
    append_rows(lines, data, ["http_server", "http_client", "http_union", "pokedex_filter"])
    return "\n".join(lines)


def append_rows(lines, data, keys):
    for name, row in data.items():
        cells = [f"{cell['tokens']} ({cell['ratio']:.3f}×)" if cell else "N/A" for cell in (row.get(key) for key in keys)]
        lines.append("| " + " | ".join([name, *cells]) + " |")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("results", type=Path)
    parser.add_argument("--dictionary", type=Path, default=Path("_build/dict/cl100k_base.tiktoken"))
    parser.add_argument("--markdown", action="store_true")
    args = parser.parse_args()
    report = json.loads(args.results.read_text())
    encoder = tokenizer(args.dictionary)
    data = compare(report, encoder)
    for name, cells in other_tasks(report, encoder).items():
        data[name].update(cells)
    print(markdown(data) if args.markdown else json.dumps(data, indent=2))


DIGESTS = {
    "http_bench/go_http/main.go": "47090833323d64528f6525e12b46eddba82b63fe43aae2e8c505158289185d4a",
    "http_bench/rust_http/src/main.rs": "7adfb497de9d2b3f98c16ef00e80467643e95df9084006f08675c789123503df",
    "http_bench/tky_client/main.tky": "7fec374f4d25ec356c0ad5097a553cb3e573ee0c359d7fc09aa6369e27964adc",
    "http_bench/tky_server/main.tky": "11f671298509fa626ea3407f66ef93e17a36006779be51440f9d143db92bd00c",
    "http_bench/ts_http/effect-client.ts": "7433013b52368346547df921d37a6bba7b68898d612cd26bdbce9634fabee6b2",
    "http_bench/ts_http/effect-server.ts": "a3904c10988e857fda0db1cbb9192c4ecc78ea33d612d4a9e36cbba513f26b43",
    "http_bench/ts_http/plain-client.ts": "6f16afa6cfe75be60ba9d3232da083db79c48bad81092626cf0b9b6d1d98f6d5",
    "http_bench/ts_http/plain-server.ts": "7ec5709d6b51cd069fe89f146e3a536c9c44978fbf6ce22c9357dc4b558add00",
    "pokedex_bench/nsh_app/src/main.rs": "8f255bd6f857b7f5280d9cc54db28097a8bb59e52f1db85082c3d5ae952b17d7",
    "pokedex_bench/tky_app/main.tky": "e45ba007bd4503c6fb3f27ae16dc24ab28fc6abdc6f3105045ca43237310a360",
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
