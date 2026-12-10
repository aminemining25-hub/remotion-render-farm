#!/usr/bin/env bash
# Render ONE frame as a PNG on GitHub Actions and download it.
# Use it to check composition / typography before spending minutes on a video.
#
#   ./scripts/preview.sh
#   ./scripts/preview.sh --frame 150 --props '{"title":"GOLD"}'
set -euo pipefail

REPO="${REPO:-$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null || echo aminemining25-hub/remotion-render-farm)}"
COMPOSITION="Demo3D"
FRAME=60
SCALE=0.5
PROPS='{}'
OUT="previews"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --composition) COMPOSITION="$2"; shift 2 ;;
    --frame)       FRAME="$2";       shift 2 ;;
    --scale)       SCALE="$2";       shift 2 ;;
    --props)       PROPS="$2";       shift 2 ;;
    --out)         OUT="$2";         shift 2 ;;
    -h|--help)     sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown argument: $1" >&2; exit 1 ;;
  esac
done

before=$(gh run list --repo "$REPO" --workflow preview.yml --limit 1 \
  --json databaseId --jq '.[0].databaseId // 0' 2>/dev/null || echo 0)

echo "→ still: $REPO $COMPOSITION frame $FRAME"

gh workflow run preview.yml --repo "$REPO" \
  -f composition="$COMPOSITION" \
  -f frame="$FRAME" \
  -f scale="$SCALE" \
  -f props="$PROPS"

run_id=""
for _ in $(seq 1 30); do
  latest=$(gh run list --repo "$REPO" --workflow preview.yml --limit 1 \
    --json databaseId --jq '.[0].databaseId // 0' 2>/dev/null || echo 0)
  if [[ -n "$latest" && "$latest" != "null" && "$latest" -gt "$before" ]]; then
    run_id="$latest"
    break
  fi
  sleep 2
done

[[ -n "$run_id" ]] || { echo "could not find the queued run" >&2; exit 1; }
echo "→ run $run_id  https://github.com/$REPO/actions/runs/$run_id"

gh run watch "$run_id" --repo "$REPO" --interval 10 --exit-status

mkdir -p "$OUT"
gh run download "$run_id" --repo "$REPO" -n preview -D "$OUT"
ls -lh "$OUT"
