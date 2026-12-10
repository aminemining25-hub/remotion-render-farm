#!/usr/bin/env bash
# Trigger a render on GitHub Actions from the phone, wait for it, download the mp4.
#
#   ./scripts/render.sh
#   ./scripts/render.sh --duration 900 --chunks 6
#   ./scripts/render.sh --duration 600 --props '{"title":"GOLD","accent":"#ffc14d"}'
#   ./scripts/render.sh --composition MyScene --duration 1080 --chunks 8
#
# Needs `gh` authenticated (gh auth login). Override the repo with REPO=owner/name.
set -euo pipefail

REPO="${REPO:-$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null || echo aminemining25-hub/remotion-render-farm)}"
COMPOSITION="Demo3D"
DURATION=300
FPS=30
CHUNKS=4
SCALE=1
PROPS='{}'
OUT="out"
WAIT=1

while [[ $# -gt 0 ]]; do
  case "$1" in
    --composition) COMPOSITION="$2"; shift 2 ;;
    --duration)    DURATION="$2";    shift 2 ;;
    --fps)         FPS="$2";         shift 2 ;;
    --chunks)      CHUNKS="$2";      shift 2 ;;
    --scale)       SCALE="$2";       shift 2 ;;
    --props)       PROPS="$2";       shift 2 ;;
    --out)         OUT="$2";         shift 2 ;;
    --no-wait)     WAIT=0;           shift   ;;
    -h|--help)     sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown argument: $1" >&2; exit 1 ;;
  esac
done

[[ "$DURATION" =~ ^[0-9]+$ ]] || { echo "--duration must be a number of frames" >&2; exit 1; }

before=$(gh run list --repo "$REPO" --workflow render.yml --limit 1 \
  --json databaseId --jq '.[0].databaseId // 0' 2>/dev/null || echo 0)

echo "→ dispatcher: $REPO $COMPOSITION ${DURATION}f @ ${FPS}fps over $CHUNKS job(s)"

gh workflow run render.yml --repo "$REPO" \
  -f composition="$COMPOSITION" \
  -f duration="$DURATION" \
  -f fps="$FPS" \
  -f chunks="$CHUNKS" \
  -f scale="$SCALE" \
  -f props="$PROPS"

run_id=""
for _ in $(seq 1 30); do
  latest=$(gh run list --repo "$REPO" --workflow render.yml --limit 1 \
    --json databaseId --jq '.[0].databaseId // 0' 2>/dev/null || echo 0)
  if [[ -n "$latest" && "$latest" != "null" && "$latest" -gt "$before" ]]; then
    run_id="$latest"
    break
  fi
  sleep 2
done

if [[ -z "$run_id" ]]; then
  echo "could not find the queued run — open https://github.com/$REPO/actions" >&2
  exit 1
fi

echo "→ run $run_id  https://github.com/$REPO/actions/runs/$run_id"

if [[ "$WAIT" -eq 0 ]]; then
  echo "not waiting (--no-wait). Download later with:"
  echo "  gh run download $run_id --repo $REPO -n final-video -D $OUT"
  exit 0
fi

# gh run watch exits non-zero when the run fails
gh run watch "$run_id" --repo "$REPO" --interval 20 --exit-status

mkdir -p "$OUT"
gh run download "$run_id" --repo "$REPO" -n final-video -D "$OUT"

if [[ -f "$OUT/final.mp4" ]]; then
  target="$OUT/video-$run_id.mp4"
  mv "$OUT/final.mp4" "$target"
  echo "✓ $target  ($(du -h "$target" | cut -f1))"
  echo "  permanent copies: https://github.com/$REPO/releases"
fi
