# Green screen (chroma key)

Green screen keys out a solid backdrop color in a video and shows a background
image through the keyed pixels. It is a per-pixel effect applied to the
full-frame base video during export, tuned with tolerance, edge softness, and
spill suppression, and optionally limited to a time range and a rectangular
region of the frame.

This document describes the data model, the rendering pipeline, the export
decisions that green screen influences, and the sample UI that drives it.

## Overview

- The effect lives on a `VideoMediaItem` as an optional `chromaKey` object.
- Keying runs in the frame compositor: for each affected frame the background
  image is drawn first, then the source frame is drawn on top with the keyed
  pixels made transparent, then overlays and watermarks composite as usual.
- Keying only applies to the full-frame base video, not to picture-in-picture
  video overlays.
- Any WebM source that uses green screen is transcoded to MP4/H.264 for
  reliability, matching how filters and overlays already behave.

## Data model

Types live in [src/types/effects.ts](../src/types/effects.ts).

```ts
interface ChromaKeyRegion {
  x1: number; // left,  output video pixels
  y1: number; // top
  x2: number; // right
  y2: number; // bottom
}

interface ChromaKeyConfig {
  color: string;            // hex key color, e.g. '#00ff00'
  tolerance: number;        // 0-100 base color-distance threshold
  softness?: number;        // 0-100 feather band beyond tolerance
  spillSuppression?: number;// 0-100 despill of the key color on subject edges
  startMs?: number;         // keying active-range start on the video timeline
  endMs?: number;           // keying active-range end (frames outside are untouched)
  region?: ChromaKeyRegion; // limits keying to a rectangle; omitted keys the whole frame
  backgroundImageFile?: File;      // runtime background image (not serialized)
  backgroundImageFileName?: string;// persisted name, resolved to a File at runtime
}
```

`ChromaKeyConfig` is attached to a video item:

```ts
// src/types/mediaItem.ts
interface VideoMediaItem extends FileBackedMediaItem {
  // ...
  chromaKey?: ChromaKeyConfig;
}
```

The runtime `File` + persisted filename pattern mirrors `TitleConfig`'s
background image so a host can serialize the project and re-resolve the image
later.

Both `ChromaKeyConfig` and `ChromaKeyRegion` are exported from the package
entry point ([src/index.ts](../src/index.ts)).

## How the config reaches the renderer

The config rides on the existing export plumbing; no separate channel was added.

```
VideoMediaItem.chromaKey
  -> VideolabComposer.buildVideoSegmentsForExport()   // src/composer/composer.ts
  -> VideoExportSegment.chromaKey                      // src/types/composer.ts
  -> VideoSegmentInfo.chromaKey                        // src/export/videoExporter.ts
  -> FrameProcessor.setCurrentChromaKey(config)        // per segment
  -> compositeImagesOnFrame(..., chromaKey, background)// src/frames/frameCompositor.ts
```

Per segment, `VideoExporter` calls `FrameProcessor.setCurrentChromaKey(segment.chromaKey)`.
That setter preloads the background image once (via `createImageBitmap(file)`)
and holds it for the whole segment, so the image is not decoded per frame.
Gap-frame and title-frame generation clear the key with
`setCurrentChromaKey(undefined)` so only real video frames are keyed.

## Rendering pipeline

All keying happens in
[src/frames/frameCompositor.ts](../src/frames/frameCompositor.ts).

### Per-frame order of operations

For a frame where keying is active:

1. `applyChromaKey(sourceFrame, config, w, h)` draws the source frame onto a
   reusable scratch canvas, reads the pixels once with `getImageData`, computes
   a per-pixel alpha mask, optionally despills, and writes them back with
   `putImageData`. It returns the scratch canvas (keyed pixels are transparent).
2. The background image is drawn to the main canvas with
   `drawImageCover` (CSS `background-size: cover` semantics).
3. The keyed source canvas is drawn over the background (with any active CSS
   filter applied), so the background shows through the transparent pixels.
4. Image overlays, blur overlays, watermarks, etc. composite on top as usual.

Because the keyed source is composited over an opaque background, pixels outside
the region and non-keyed subject pixels remain fully opaque, so only the keyed
areas reveal the background.

### Keying math

`applyChromaKey` works in RGB space:

- `dist` is the Euclidean distance from a pixel to the key color, normalized
  against the maximum possible distance (`sqrt(3 * 255^2)`).
- `tolerance` maps to a distance threshold `tol`. Pixels with `dist <= tol`
  become fully transparent.
- `softness` maps to a feather band `soft`. Pixels between `tol` and
  `tol + soft` fade linearly from transparent to opaque, softening the edge.
  With `soft = 0` there is a hard cut at `tol`.
- `spillSuppression` desaturates the key color's dominant channel on the
  surviving pixels (for a green key, green above the average of red and blue is
  pulled toward that average), reducing colored fringing on subject edges.

### Region gating (spatial)

`applyChromaKey` iterates only the pixel rows and columns inside
`config.region` (clamped to the frame, order-independent corners). Pixels
outside the region are left untouched (fully opaque), so the original video
shows there. The full-frame `getImageData`/`putImageData` cost is fixed, while
the per-pixel loop cost scales with the region area.

### Time-range gating (temporal)

`FrameProcessor.chromaKeyAppliesAt(timestampMs)` returns true only when the
frame timestamp is within `[startMs, endMs)` (either bound may be omitted for an
open range). This is evaluated per frame, so:

- Frames outside the range are rendered without keying and can still take the
  encoder passthrough fast path.
- The chroma arguments are only forwarded to the compositor when keying applies,
  so a frame composited for another reason (an overlay) is never accidentally
  keyed.

### Efficiency notes

- Two module-level `OffscreenCanvas` instances are reused across frames: the
  main compositing canvas and a separate chroma scratch canvas (created with
  `willReadFrequently: true`). Neither is reallocated unless the video
  dimensions change, which avoids exhausting the browser's bitmap allocator on
  long exports.
- The background image is decoded to an `ImageBitmap` once per segment and
  closed when the segment changes or when `FrameProcessor.close()` runs.
- Keying forces re-encode (it cannot pass through), so it disables the
  passthrough optimization only for the frames where it is active.

## Export decisions influenced by green screen

Green screen is a transcode-forcing, per-pixel effect, so several export
heuristics must account for it.

### Output format: WebM sources become MP4/H.264

[src/export/segmentAnalyzer.ts](../src/export/segmentAnalyzer.ts)'s
`detectOutputFormat` routes any single WebM segment that needs transcoding
(left-trim, overlays, speed, reverse, filters, or green screen) to MP4/H.264.
This is the established "transcoding a WebM segment always outputs MP4 for
reliability" rule; `chromaKey` was added to the trigger list.

Without this, a WebM/VP8 source would keep a `V_VP9` track header while the
encoder emits VP8 frames (the codec chosen for the passthrough check), producing
a file with audio but no decodable video.

### Audio extraction

[src/audio/audioExtraction.ts](../src/audio/audioExtraction.ts)'s
`willLikelyPassthrough` mirrors the video passthrough rules to decide whether to
extract real source audio. It treats `chromaKey` as forcing a transcode, so real
audio is extracted (rather than a silent stub) for green screen exports.

`VideoExporter.canPassthrough` likewise returns false when `chromaKey` is set.

### Encoder latency mode for VP8/VP9

[src/frames/frameEncoder.ts](../src/frames/frameEncoder.ts) forces
`latencyMode: 'realtime'` for VP8/VP9 output codecs. In `'quality'` mode the
libvpx encoder uses frame lookahead (`lag_in_frames`) and buffers the first
frames, which stalls the pipeline's one-frame-in / one-chunk-out model and
drops the leading keyframe (non-seekable output). `'realtime'` restores
one-chunk-per-frame output. This applies to all VPx output, not just green
screen (for example the converter's H.264 to VP9 path).

## Processing-time estimate

[src/export/processingEstimator.ts](../src/export/processingEstimator.ts) adds a
green-screen term. Keying is the most expensive per-frame operation because of
the full-frame pixel read/write plus a per-pixel loop.

```
extra = durationFraction * (CHROMA_FIXED_COST + CHROMA_AREA_COST * regionFraction)
estimate *= 1 + extra
```

- `durationFraction` is the keyed time range divided by the total duration.
- `regionFraction` is the region area divided by the frame area (1 for whole
  frame). The fixed cost models the full-frame `getImageData`/`putImageData`;
  the area cost models the per-pixel loop.

The fractions are supplied via `VideoProcessingInfo` fields (`hasChromaKey`,
`chromaKeyDurationFraction`, `chromaKeyRegionFraction`). The composer-based
`estimateExportTime` computes them from the item's `chromaKey`, and
`estimateExportTimeForVideo` accepts them as options for hosts that estimate
before building a composer. The constants are empirical and tunable.

## Sample UI

The sample scenario is
[sample/src/scenarios/greenScreen.ts](../sample/src/scenarios/greenScreen.ts).
It picks a video and a background image, exposes the key color plus
tolerance/softness/spill sliders, a time-range slider, and a region selector,
then sets `chromaKey` on the video item and exports.

Two reusable components back the interactive picks. Both freeze the current
preview frame into an in-page canvas laid exactly over the video (accounting for
`object-fit: contain` letterboxing) and never invoke the native `EyeDropper`
API, which was found to trap input in embedded browsers:

- [sample/src/components/colorEyedropper.ts](../sample/src/components/colorEyedropper.ts):
  click the frozen frame to sample the key color.
- [sample/src/components/regionSelector.ts](../sample/src/components/regionSelector.ts):
  drag a rectangle on the frozen frame to define the region, reported in the
  video's native pixel coordinates.

The scenario recomputes the pre-export estimate whenever the video, time range,
or region changes.

## File reference

| Area | File |
|------|------|
| Types (`ChromaKeyConfig`, `ChromaKeyRegion`) | [src/types/effects.ts](../src/types/effects.ts) |
| `VideoMediaItem.chromaKey` | [src/types/mediaItem.ts](../src/types/mediaItem.ts) |
| Export segment type | [src/types/composer.ts](../src/types/composer.ts) |
| Composer mapping | [src/composer/composer.ts](../src/composer/composer.ts) |
| Keying + compositing | [src/frames/frameCompositor.ts](../src/frames/frameCompositor.ts) |
| Per-segment config, range gating | [src/frames/processors/frameProcessor.ts](../src/frames/processors/frameProcessor.ts) |
| Segment wiring, passthrough guard | [src/export/videoExporter.ts](../src/export/videoExporter.ts) |
| Output format decision | [src/export/segmentAnalyzer.ts](../src/export/segmentAnalyzer.ts) |
| Audio passthrough guard | [src/audio/audioExtraction.ts](../src/audio/audioExtraction.ts) |
| VP8/VP9 encoder latency mode | [src/frames/frameEncoder.ts](../src/frames/frameEncoder.ts) |
| Processing estimate | [src/export/processingEstimator.ts](../src/export/processingEstimator.ts) |
| Estimate wiring | [src/export/runExport.ts](../src/export/runExport.ts) |
| Public exports | [src/index.ts](../src/index.ts) |
| Sample scenario | [sample/src/scenarios/greenScreen.ts](../sample/src/scenarios/greenScreen.ts) |
| Color eyedropper component | [sample/src/components/colorEyedropper.ts](../sample/src/components/colorEyedropper.ts) |
| Region selector component | [sample/src/components/regionSelector.ts](../sample/src/components/regionSelector.ts) |

## Limitations and future work

- Keying applies to the full-frame base video only. Keying a picture-in-picture
  video overlay over a lower video track is not supported.
- The background is a static image. A solid color or a video background would
  require additional pipeline work.
- Keying is RGB distance based. A luma/chroma (YCbCr) key could improve results
  on uneven backdrops but was not needed for the initial implementation.
- The estimate multipliers are empirical; revisit if hardware or codec paths
  change.
