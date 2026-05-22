# H.265 streaming decode refactor plan

## Goal

Eliminate the periodic HEVC decoder teardown/reinitialization that currently
happens once per ~1000-frame chunk in `H265Processor.processFramesForward`,
and reduce the trailing-B-frame "cache miss" drops at chunk boundaries.

## Current state

`src/frames/processors/h265Processor.ts` has two goals in tension:

1. **File-level docstring (lines 14-22)** states the intended design:
   *"Submit ALL frames to the decoder in one continuous stream, flush() only
   once at the end."* The reason is that H.265 CRA (Clean Random Access)
   keyframes are rejected by WebCodecs after `flush()`, so closing the
   decoder mid-stream is dangerous unless the next chunk starts on a true IDR.
2. **Implementation in `processFramesForward`** does the opposite: it splits
   into 1000-frame keyframe-aligned chunks and calls `closeBatchDecoder()`
   between every chunk. The comment "each chunk gets a fresh decoder to
   avoid CRA keyframe rejection issues" is a workaround, not the original
   design.

The reason for the contradiction is **memory**: 1000 decoded `ImageBitmap`s
at 1080p can approach ~8 GB if held simultaneously. The current code decodes
a full chunk, then encodes it, then drops bitmaps. Closing the decoder
between chunks is incidental: the chunk boundary is keyframe-aligned, so a
fresh decoder usually works, and they close to make sure no state from
chunk N leaks into chunk N+1.

## Costs of the current design

- One decoder initialization per ~1000 frames (about 4 inits per minute at
  60 fps). Each init has non-trivial HEVC parameter-set setup cost.
- Trailing B-frames at chunk boundaries get dropped because the decoder is
  flushed before its forward references arrive. These show up as
  `H.265 cache miss at <ts>ms - skipping frame` debug logs.
- Estimator has to inflate `msPerFrame` to absorb this overhead, which
  reduces estimate accuracy across the board.

## Proposed approach

Keep one decoder open for the whole forward stream and interleave decode
and encode so memory stays bounded.

- Feed frames into the H.265 decoder continuously across what are currently
  chunk boundaries.
- As each `ImageBitmap` comes out of the decoder (WebCodecs delivers in
  display order), hand it straight to the encoder and `close()` the bitmap
  immediately after.
- Cap in-flight bitmaps with a small ring buffer (8-16 bitmaps) by
  backpressuring the decoder feed when the encoder cannot keep up.
- Drop the per-chunk `clearBitmapCache()` / `closeBatchDecoder()` calls.
- `flush()` only once at the end of the stream.

This removes per-chunk decoder reinit, keeps the reference-frame buffer
intact, and reduces (or eliminates) trailing-B-frame cache misses at the
old chunk boundaries.

## Required code changes

### `src/codecs/codecService.ts`

`decodeVideoFrames(frames)` is batch-oriented today: it takes an array,
returns an array. Going streaming requires either:

- adding a new streaming API on `CodecService` (e.g. `decodeVideoStream`
  that accepts an async-iterable input and yields decoded frames), or
- exposing the underlying `IVideoCodec` so `H265Processor` can drive it
  directly.

Recommendation: add a streaming method on `CodecService` so the lifecycle
(create, init, close) stays inside the service. Reuse the existing
`batchDecoder` field, but do not close it between submissions.

### `src/frames/processors/h265Processor.ts`

Rewrite `processFramesForward` to:

1. Sort all frames into decode order once.
2. Open the decoder.
3. Use a producer task that feeds frames into the decoder, awaiting
   backpressure from the ring buffer.
4. Use a consumer task that pulls decoded bitmaps in display order, runs
   the existing displayability check and forced-keyframe logic, encodes
   immediately, then closes the bitmap.
5. `flush()` once after the last frame, then `close()` the decoder.

Preserve current behavior:

- 5KB-IDR pre-roll skip via `isDisplayableH265Frame`.
- Forced keyframe interval (`KEYFRAME_INTERVAL_MS = 2000`).
- Last-frame forced keyframe.
- PTS-difference duration recalculation.
- Progress callback cadence (every 10% of frames processed).

`processFramesReversed` is **not** changed by this work. Reverse playback
needs all bitmaps in a chunk before it can reverse them, so it has to keep
its current chunked shape. The streaming optimization is forward-only.

### Estimator

Once measured, lower `CODEC_PROFILES.h265.msPerFrame` and `overheadMs` in
`src/export/processingEstimator.ts` to reflect the new performance, and
update the comment block that calls out the per-chunk reinit cost.

## Caveats and risks

- Some browsers have practical upper bounds on HEVC decoder lifetime
  (handle leaks, GPU memory). For very long sources (multi-hour, 4K) a
  single decoder may degrade. The new code should still defensively
  re-init on demonstrated decoder error, just not every 1000 frames.
  Optional: re-init every N minutes of source as a safety valve.
- The ring buffer size needs tuning. Too small and the decoder stalls
  waiting for the encoder; too large and memory regresses.
- Encoder backpressure must be honored. If the H.264 encoder's queue
  grows unbounded while waiting on decoded bitmaps, memory wins are lost.
- The displayability filter currently runs after decode (per chunk). In
  the streaming version it still runs per frame, but undisplayable frames
  must be fed to the decoder anyway (for reference) and only skipped at
  the encode step. This matches the current behavior.

## Suggested rollout

1. Land the estimator tuning that is already in `processingEstimator.ts`
   so user-facing time estimates are closer to reality immediately.
2. Land the streaming refactor on a branch with a feature flag (env var
   or constructor option) so it can be A/B tested against the chunked
   path on real source files.
3. Measure: export time, peak memory, count of trailing cache-miss logs,
   number of decoder init events.
4. If wins are clear and stable across H.265 sources (.mov, .mp4, 30 fps,
   60 fps, 1080p, 4K), remove the flag and the chunked forward path.
5. Re-tune the estimator profiles and remove the per-chunk-reinit comment.

## Out of scope

- Reverse playback H.265 (`processFramesReversed`).
- Cross-codec encoder changes (H.264 output path is unchanged).
- WebM/VP9 path (already streaming where applicable).
- Hardware vs software decode detection (out of our control via
  WebCodecs).
