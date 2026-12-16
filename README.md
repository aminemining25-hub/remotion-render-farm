# remotion-render-farm

Turn free GitHub Actions runners into a **Remotion + Three.js render farm**.

Your phone exports `/sdcard`, commits, or just sends a `workflow_dispatch` — a
public repo gets **4 vCPU / 16 GB RAM / 14 GB disk per job, unlimited minutes,
$0**. The workflow splits the timeline into N frame ranges, renders them in
parallel, and stitches the chunks back into one mp4 with `ffmpeg -c copy`.

```mermaid
graph LR
  A[duration=900<br/>chunks=6] --> B[plan<br/>frames 0-149, 150-299, ...]
  B --> C1[runner 1<br/>0-149]
  B --> C2[runner 2<br/>150-299]
  B --> C3[...]
  C1 --> D[stitch<br/>ffmpeg concat]
  C2 --> D
  C3 --> D
  D --> E[final.mp4<br/>artifact + release]
```

---

## Quickstart

```bash
# 1. first time: publish this folder (repo already public → unlimited minutes)
gh repo create remotion-render-farm --public --source=. --push

# 2. check the composition builds
gh workflow run preview.yml            # one PNG, ~60-90 s
./scripts/preview.sh --frame 90        # ...and download it

# 3. render a video
./scripts/render.sh --duration 300 --chunks 4
```

> On this phone there is no `/usr/bin/env`, so call the scripts as
> `bash scripts/render.sh ...` / `bash scripts/preview.sh ...`.

`scripts/render.sh` prints the run URL, watches the jobs, downloads
`out/video-<run>.mp4`, and every render also lands in
**Releases** as a permanent download link.

From the Actions tab you can do the same thing by hand: **render → Run workflow**.

---

## Workflow inputs

| Input | Default | Notes |
|---|---|---|
| `composition` | `Demo3D` | ID from `npm run compositions` |
| `duration` | `300` | total frames (`fps × seconds`) |
| `fps` | `30` | 30 is cheap, 60 doubles the work |
| `chunks` | `4` | parallel jobs = parallel runners |
| `concurrency` | `2` | Chrome tabs per job; 2 is safe for WebGL |
| `crf` | `18` | H.264 quality, lower = bigger/better |
| `scale` | `1` | `0.5` → half resolution, ~4× faster |
| `gl` | `swangle` | WebGL backend; `swangle` is the software one that works without a GPU |
| `props` | `{}` | JSON merged into the composition's `defaultProps` |
| `publish_release` | `true` | attach the mp4 to a Release |

Rule of thumb: keep `duration / chunks ≤ 1800` frames per job so a chunk stays
well under the 6-hour cap.

---

## How it stays inside the runner limits

| Limit | What this repo does |
|---|---|
| **6 h max per job** | frames are split into chunks; each job renders only its range with `--frames=start-end` |
| **no GPU** | `--gl=swangle` (SwiftShader software WebGL) for Three.js; plain 2D compositions don't care |
| **14 GB disk** | JPEG intermediate frames, small `public/` assets, chunks discarded after stitch |
| **ephemeral runner** | the mp4 is uploaded as an artifact (30 d) and attached to a Release (permanent) |
| **20 parallel jobs** | `chunks` above ~20 just queues |
| **1 GB artifact / 2 GB release asset** | above that, lower `crf`, raise `crf`, or lower `scale` |

---

## Local development

```bash
npm install
npm run dev        # remotion studio → http://localhost:3000
npm run preview    # one PNG
npm run render     # full mp4 locally
```

Rendering locally needs Chrome Headless Shell (`npx remotion browser ensure`).
On arm64 Android this works but is slow — that's the point of the farm.

---

## Making your own video

1. Add `src/scenes/MyScene.tsx` exporting a component that takes your props.
2. Register it in `src/Root.tsx` with an `id`. Keep `calculateMetadata` if you
   want width/height/fps/length to come from props.
3. `npx remotion compositions src/index.ts` to confirm the ID.
4. `./scripts/render.sh --composition MyScene --duration 600 --chunks 6`.

### Useful pieces already wired up

- **Frame-driven 3D** — `CameraRig` positions the camera from
  `useCurrentFrame()`, meshes rotate with the frame. No `requestAnimationFrame`,
  so every frame is deterministic and chunks stitch seamlessly.
- **Aspect ratios** — `format: "landscape" | "portrait" | "square"` in props
  changes the output size, and the overlay scales with frame height.
- **Props from the CLI** — `--props=props.json` is written by the workflow from
  the `props` input; `defaultProps` stay as fallback values.
- **Assets** — put images/audio/`.glb` in `public/`, load with
  `staticFile('name.png')` or `useLoader(GLTFLoader, staticFile('model.glb'))`.

### Stickman cartoon shorts

`GravityChamberStyle` is the reusable portrait style composition: an illustrated
room, heavy inked stick figures with expressive faces, fast action beats and
large phone-readable captions. Add future episodes as compositions in
`src/scenes/` and dispatch them through the same GitHub Actions render workflow.
The first example story and beat map live in
`stories/gravity-chamber-style-script.md`.

The voiced longer-form example is `GravityStory`, with its original script in
`stories/milo-gravity-story-script.md`; it uses the same illustrated stickman
visual language with a new 3D world, character arc, and rendered narration.

### Determinism checklist

Chunks are rendered by *different machines*, so anything time- or
randomness-based must come from `useCurrentFrame()`, props, or a seeded PRNG.
`Math.random()`, `Date.now()` and CSS `animation` will make the seams visible.

---

## Costs

Public repos: free and unlimited. Private repos: 2,000 min/month free, then
$0.008/min — a 4-chunk render of 300 frames is roughly 4 × 3 min ≈ 12 min.

**Remotion licence:** free for individuals and companies of up to 3 people;
larger companies need a company licence from remotion.dev.

## Gotchas

- First run is slow (~2 min) because Chrome Headless Shell downloads each time.
  Cache it later with `actions/cache` on `node_modules/.remotion` if it matters.
- `swangle` is software rendering: ~5-15 fps of output per second of wall clock
  at 1080p for the demo scene. Parallel chunks are how you win.
- Concatenating chunks with `-c copy` requires identical encoder settings — that
  is why every job gets the same `crf`/`scale`. The stitch job re-encodes
  automatically if the copy fails.
- Never put secrets in `props` or in the repo: the repo is public and props are
  echoed into the run summary.
