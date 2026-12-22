#!/bin/sh
set -eu

mode=${1:-verify}
case "$mode" in
  verify|measure) ;;
  *) echo "usage: sh regex/run.sh [verify|measure]" >&2; exit 2 ;;
esac

run_case() {
  label=$1
  shift
  for engine in tsukuyomi go rust pike re2; do
    case "$engine" in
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
