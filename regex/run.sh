#!/bin/sh
set -eu

ultra_dir=${ULTRA_EXTRA_DIR:-}
mode=${1:-verify}
case "$mode" in
  verify|measure) ;;
  *) echo "usage: sh regex/run.sh [verify|measure]" >&2; exit 2 ;;
esac

run_case() {
  label=$1
  shift
  if [ "$#" = 3 ]; then set -- "$@" boolean 100000 "" ""; fi
  engines="tsukuyomi go rust pike re2"
  case "$label" in
    literal|dated|request|alternative-256|alternative-1024|nested-256|nested-1024|captures-date|captures-request|findAll|replaceAll)
      if [ -n "$ultra_dir" ]; then engines="$engines ultra"; fi ;;
  esac
  for engine in $engines; do
    case "$engine" in
      ultra) result=$("$ultra_dir/ultra-regex" "$mode" "$@") ;;
      rust|pike) result=$(regex/rust/target/release/regex-comparison "$engine" "$mode" "$@") ;;
      *) result=$("_build/$engine" "$mode" "$@") ;;
    esac
    case "$mode/$result" in
      verify/ok) ;;
      measure/*[!0-9]*|measure/) echo "$engine failed $label" >&2; exit 1 ;;
      measure/*) ;;
      *) echo "$engine failed $label" >&2; exit 1 ;;
    esac
    printf '%s\t%s\t%s\n' "$label" "$engine" "$result"
  done
}

run_case literal 'status=ready' 'worker=5 status=ready' 'worker=5 status=queued'
run_case dated '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' '2026-12-22' '2026/12/22'
run_case request '(GET|POST) /api/[a-z]+' '09:30 GET /api/orders' '09:30 GET /assets/icon'
run_case unicode '東京.駅' '路線 東京東駅 到着' '路線 東京駅 到着'

for size in 256 1024; do
  a=$(printf "%0${size}d" 0 | tr 0 a)
  x=$(printf "%0${size}d" 0 | tr 0 x)
  run_case "alternative-$size" 'a*b|a' "$a" "$x" boolean 100000 '' ''
  run_case "nested-$size" '(a+)+b' "${a}b" "${a}!" boolean 5000 '' ''
done

run_case captures-date '^([0-9]{4})-([0-9]{2})-([0-9]{2})$' '2026-12-22' '2026/12/22' captures 20000 '2026|12|22' ''
run_case captures-request '(GET|POST) /([a-z]+)/([a-z]+)' '09:30 GET /api/orders' '09:30 GET /assets' captures 20000 'GET|api|orders' ''
run_case findAll '[0-9]+' 'a12 b345 c6' 'none' findAll 20000 '12|345|6' ''
run_case replaceAll '[0-9]+' 'a12 b345 c6' 'none' replaceAll 20000 'a# b# c#' 'none'
