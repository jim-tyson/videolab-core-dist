# @videolab/core (distribution)

This repository contains the **pre-built distribution** of
[`@videolab/core`](https://github.com/jim-tyson/videolab-core) — a pure
video processing pipeline for the browser (WebCodecs muxers, demuxers,
frame compositing, export orchestration).

The source code lives in a private repository. This repository ships only
the compiled artifacts in `dist/` so that downstream projects can install
the library without source access.

## Install

```bash
npm install github:jim-tyson/videolab-core-dist
```

Pin to a tag for stability:

```json
"@videolab/core": "github:jim-tyson/videolab-core-dist#v0.9.0"
```

## Usage

```ts
import { VideolabComposer, VideoExporter, MP4Muxer, configure } from "@videolab/core";
```

Full API reference: [documentation/videolab-core.md](./documentation/videolab-core.md).

See the [live sample app](https://jim-tyson.github.io/videolab-core-dist/)
for end-to-end integration examples (trim, overlay, audio replace,
transitions, titles, stitch).

## Run the sample locally

The full sample source is in [`sample/`](./sample). It consumes the
prebuilt library at the repo root via `file:..`, so you don't need to
build anything separately.

```bash
git clone https://github.com/jim-tyson/videolab-core-dist.git
cd videolab-core-dist/sample
npm install
npm run dev
```

Vite opens `http://localhost:5273` automatically. Use a recent
Chromium-based browser; WebCodecs is required.

## License

UNLICENSED. © James Anthony. This is a copyrighted work and may not be
used without express permission of the author.
