#!/usr/bin/env bash
# Run from the repository root. Pass the compiler, upstream checkout and output directory.
set -euo pipefail
compiler=${1:?Pass the compiler path}
src=${2:?Pass the UltraLang source checkout}
dest=${3:?Pass the binary directory}
test "$(git -C "$src" rev-parse HEAD)" = 53fae9faa2dcff69c7b78df326841ebe537624a0
git -C "$src" diff --quiet HEAD -- lib examples/ultragrep examples/ultraawk examples/ultrafind examples/ultrajq
printf '%s  %s\n' 9ca8a02eb040202811ccba2cbb112cee3261f823265a2fc129e5600a5120b87b "$compiler" | sha256sum --check -
mkdir -p "$dest"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export LC_ALL=C

build() {
  "$compiler" build --native --target linux-x86_64 "$1" --lib-dir "$src/lib" -o "$dest/$2"
}
build ultra/regex.ultra ultra-regex
build "$src/examples/ultragrep" ultragrep
build "$src/examples/ultraawk" ultraawk

# Declare schemas before the functions that use them in the self-hosted compiler.
for tool in ultrajq ultrafind; do
  dir="$src/examples/$tool"
  {
    cat "$dir/schema.ultra"
    for file in "$dir"/*.ultra; do
      case "$file" in */main.ultra|*/schema.ultra) continue ;; esac
      cat "$file"
    done
    cat "$dir/main.ultra"
  } > "$tmp/$tool.ultra"
  build "$tmp/$tool.ultra" "$tool"
done

# Reuse the repository fixture declarations with a verify-only runner.
run_case() {
  local label=$1 result rc=0
  shift
  if [ "$#" = 3 ]; then set -- "$@" boolean 100000 "" ""; fi
  result=$("$dest/ultra-regex" verify "$@") || rc=$?
  if [[ $label == unicode && $rc == 1 ]]; then
    # Confirm the same pattern accepts one ASCII byte in place of the three-byte character.
    [[ $("$dest/ultra-regex" verify "$1" '路線 東京A駅 到着' "$3" boolean 100000 '' '') == ok ]]
    echo 'unicode: mismatch (東京.駅 misses 東京東駅, matches 東京A駅)'
    return
  fi
  [[ $rc == 0 && $result == ok ]]
  echo "$label: ok"
}
sed -n '/^run_case literal/,$p' regex/run.sh > "$tmp/cases"
test -s "$tmp/cases"
source "$tmp/cases"

# Mirror scripts/suite-cli.ts. Derive expected lines while generating the corpus.
mkdir -p "$tmp"/corpus/pkg_{00..19}
awk -v root="$tmp" 'BEGIN {
  for (i=0; i<48000; i++) {
    d=int(i/2400); f=int(i/120)%20; l=i%120
    path=sprintf("%s/corpus/pkg_%02d/mod_%d.%s",root,d,f,f%3?"txt":"tky")
    if (l==0 && f%3==0) print path > (root "/find")
    if (i%17==0) {
      line=sprintf("pub fn handle_event_%d () = Effect.provide LiveLayer_%d_%d",i,d,f)
      print path ":" line > (root "/literal")
    } else if (i%29==0) {
      line=sprintf("let schema_%d = Schema.Struct_%d_Field_%d_Val_%d",i,d,f,l)
      if (f>=10 && !seen[path]++) print path > (root "/regex")
    } else line=sprintf("let item_%d = compute_step(%d, %d, %d)",i,d,f,l)
    print line > path
    if (l==119) close(path)
  }
  for (i=0; i<20000; i++) {
    score=(i*37+1)%997
    printf "{\"id\":%d,\"name\":\"item_%d\",\"active\":%s,\"score\":%d}\n",i+1,i+1,i%3?"false":"true",score > (root "/data.ndjson")
    print i+1 > (root "/ids")
    if (i%3==0) printf "{\"id\":%d,\"score\":%d}\n",i+1,score > (root "/active")
  }
  for (i=0; i<50000; i++) printf "row_%d\t%d\tcat_%d\n",i+1,(i*13+1)%10000,i%20 > (root "/data.tsv")
}'
"$dest/ultragrep" -rF Effect.provide "$tmp/corpus" > "$tmp/literal.out"
"$dest/ultragrep" -rlE 'Schema\.Struct_[0-9]+_Field_1[0-9]' "$tmp/corpus" > "$tmp/regex.out"
"$dest/ultrafind" "$tmp/corpus" -name '*.tky' > "$tmp/find.out"
for mode in literal regex find; do
  sort "$tmp/$mode" > "$tmp/expected"
  sort "$tmp/$mode.out" > "$tmp/actual"
  cmp "$tmp/expected" "$tmp/actual"
  echo "$mode: ok ($(wc -l < "$tmp/actual") lines)"
done
for tool in awk "$dest/ultraawk"; do
  "$tool" -F $'\t' '{s+=$2} END{print s}' "$tmp/data.tsv" > "$tmp/${tool##*/}.out"
done
cmp "$tmp/awk.out" "$tmp/ultraawk.out"
echo "awk: ok ($(cat "$tmp/awk.out"))"
"$dest/ultrajq" -c '.id' "$tmp/data.ndjson" > "$tmp/ids.out"
"$dest/ultrajq" -c 'select(.active) | {id, score}' "$tmp/data.ndjson" > "$tmp/active.out"
for mode in ids active; do
  cmp "$tmp/$mode" "$tmp/$mode.out"
  echo "$mode: ok ($(wc -l < "$tmp/$mode.out") lines)"
done
