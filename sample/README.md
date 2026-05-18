# @videolab/core sample app

A small pure-TypeScript app that demonstrates end-to-end integration
scenarios with [`@videolab/core`](../).

## Scenarios

1. **Tip and tail** — Trim the head and tail off a single video with a
   two-thumb range slider, then export.
2. **Image overlay** — Composite an image onto a video, centered, starting
   halfway through the clip.
3. **Custom audio** — Mute the video's original audio and replace it with
   a supplied audio file.
4. **Transitions** — Apply optional start and end transitions
   (Fade/Wipe/Explode/Implode) to a single video.
5. **Titles** — Overlay an animated title card with a transparent
   background over the first half of a video. Choose from animations like
   `topDown`, `perspectiveCrawl`, `captionsBottom`, etc.
6. **Video stitching** — Concatenate two videos end-to-end onto a single
   timeline.

Each scenario builds a `Composition`, runs `VideoExporter`, and downloads
the exported blob.

## Run

The sample depends on the library via a local file path
(`"@videolab/core": "file:.."`). Build the library once first, then start
the dev server:

```bash
# from the repo root
npm install
npm run build

# then from /sample
cd sample
npm install
npm run dev
```

Vite opens `http://localhost:5273` automatically. Use a recent
Chromium-based browser; WebCodecs is required.

## Project layout

```
sample/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  src/
    main.ts                 # left-nav router; configures the library
    util.ts                 # demuxer dispatch, runExport, download helper
    styles.css
    components/
      debugLog.ts
      statusBar.ts
    scenarios/
      trim.ts
      overlay.ts
      audio.ts
      transitions.ts
      titles.ts
      stitch.ts
```

