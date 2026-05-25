# Plan: Allow WebM output for non-VPx sources (H.264 / H.265 → VP9)

## Goal

Make `WebM` a legitimate output format for any source the library can decode,
not just sources whose video codec already lives in WebM. Concretely: when a
user picks `surfer.mkv` (h264 + vorbis) in the Converter scenario and selects
`WebM`, produce a real `.webm` file with VP9 video and an Opus or Vorbis
audio track, transcoded through the existing export pipeline.

Today the export pipeline silently rewrites `containerFormat: 'webm'` back to
`'mp4'` whenever the source video codec is H.264 or H.265, which is why the
sample UI currently hides the WebM option for those sources. We want to lift
that silent downgrade and let the encoder transcode video to VP9.

## Constraints / what stays the same

- No new encoders. We rely on the existing VP9 encoder path
  (`src/codecs/vp9.ts`, `codecUtils.ts`'s VP9 profile fallback table).
- No changes to the remux fast-path. Remux remains codec-passthrough only;
  this work is strictly a slow-path (export pipeline) change.
- Multi-segment WebM exports (title cards + main content) already transcode
  to VP9 and must keep working with no regression.
- The single-segment passthrough decision must remain conservative: we
  passthrough only when source codec equals target codec **and** the codec
  is legal in the target container.

## Pieces already in place

- `runExport` honours `containerFormat: 'webm'` and sets
  `outputFormat.targetCodec = 'V_VP9'`
  ([src/export/runExport.ts](../src/export/runExport.ts) ~L156-L159).
- `WebMMuxer` accepts arbitrary VPx target codecs and writes a proper EBML
  header.
- `CodecService` / `codecUtils.ts` already pick a working `vp09.xx.xx.xx`
  profile via `getEncoderCodec`.
- Audio: existing multi-segment WebM exports must already encode Opus
  (title-card audio path). We will reuse that wiring for single-segment
  WebM exports.

## What changes

### 1. `src/export/videoExporter.ts` (single change)

In the single-segment passthrough-detection block (around L1138-L1152),
remove the "force container back to MP4 when source is H.264/H.265 and
target is WebM" branch. Replace it with logic that:

- Does **not** overwrite `outputFormat.targetCodec` with the source codec
  when the source codec is not legal in the target WebM container. (Today
  the code first sets `targetCodec = details.videoCodec` for the single-
  segment passthrough check, then realises that h264-in-webm is illegal and
  reverts the container.)
- Leaves `outputFormat.containerFormat = 'webm'` and
  `outputFormat.targetCodec = 'V_VP9'` (as set by `runExport`) intact.
- The downstream `canPassthrough` check will naturally fail (source codec
  ≠ target codec), so the encoder transcodes h264 → vp9.

Rough shape:

```ts
if (details.videoCodec && keepingContainerFormat) {
  const sourceFamily = normalizeCodecId(details.videoCodec); // 'h264' | 'h265' | 'vp8' | 'vp9' | 'av1'
  const targetIsWebM = outputFormat.containerFormat === 'webm';
  const sourceFitsTargetContainer = targetIsWebM
    ? (sourceFamily === 'vp8' || sourceFamily === 'vp9' || sourceFamily === 'av1')
    : true; // mp4 path is unchanged

  if (sourceFitsTargetContainer && sourceFamily !== 'h265') {
    outputFormat.targetCodec = details.videoCodec;
  }
  // else: leave targetCodec as whatever runExport chose (V_VP9 for webm,
  // H.264 fallback for H.265-source MP4 exports already handled above).
}
```

The previous "force back to MP4" branch is deleted.

### 2. Audio path verification (no code change expected)

Confirm that when `outputFormat.containerFormat === 'webm'` and the source
audio is AAC, the audio attach / encode path runs Opus encoding. The path
to check:

- `AudioExtractionService.attachSourceAudioForAll` is called with
  `containerFormat: outputFormat.containerFormat` from
  [src/export/runExport.ts](../src/export/runExport.ts) ~L165-L170.
- `src/audio/audioExtraction.ts` already branches on
  `hints.containerFormat === 'webm'` (line ~898).
- The `AudioProcessor` / `audioEncoder` should pick Opus when target
  container is webm.

If anything in that chain still assumes MP4 / AAC output for webm targets,
patch it. Expected: no change required.

### 3. Sample dropdown (`sample/src/scenarios/converter.ts`)

Broaden the WebM-eligibility test. Currently:

```ts
const remuxTargetsWebM =
  remuxStrategy?.kind === 'remux-webm' ||
  remuxStrategy?.kind === 'remux-webm-transcode-audio';
if (file && (isWebMSource(file) || remuxTargetsWebM)) { ... }
```

After: WebM is offered for any decodable source, because the export
pipeline can transcode video to VP9. Concretely, drop the
`remuxTargetsWebM` gate and offer WebM whenever a video file is loaded
(the `lockToMp4` branch already handles the "non-MP4 + re-encode override
forces MP4 only" case; revisit whether that lock still makes sense once
WebM transcoding is wired, since the export pipeline can now produce WebM
under re-encode overrides too).

Tentative rewrite:

```ts
if (file) {
  const webmOpt = document.createElement('option');
  webmOpt.value = 'webm';
  webmOpt.textContent = 'WebM';
  formatSelect.appendChild(webmOpt);
}
```

and remove the `lockToMp4` branch's MP4-only collapse (it predated
WebM-from-h264 support).

### 4. Validation

Tests to run after the change:

1. **surfer.mkv (h264 + vorbis) → WebM**: real `.webm` file, plays in
   Chrome/Edge, VP9 video, Opus or Vorbis audio.
2. **vp9 + opus MKV → WebM**: remains a fast-path remux (no regression).
3. **h264 + aac MP4 → WebM**: VP9 + Opus output, playable.
4. **vp9 + aac MP4 → WebM**: VP9 passthrough video + Opus audio.
5. **vp9 + opus WebM → WebM (Auto)**: passthrough still works, identical
   bytes possible.
6. `npm run validate:muxers` baseline (132/0/1) still passes — this suite
   focuses on remux, so it should be untouched, but confirm.

### 5. Risks / things to watch

- The forced-MP4 downgrade was protecting unwitting callers from silently
  shipping invalid `h264-in-webm` blobs. After removal, ensure the
  passthrough check truly fails for h264-source + webm-target and that the
  encoder really does spin up.
- Opus encoding latency: VP9 + Opus is much slower than h264 remux. Expect
  user-visible export time on the order of source duration.
- WebCodecs Opus support: confirmed in Chrome/Edge. Safari historically
  spotty. Out of scope.
- Bitrate / FPS overrides interaction with new WebM path: should already
  work because they flow through the same `runExport` knobs.

## Out of scope

- Encoding HEVC into WebM (not a thing).
- AV1 encoding (no encoder wired).
- Quality tuning of VP9 output (use existing default profile).
- Re-evaluating the converter's `lockToMp4` UX rule beyond removing the
  one branch that depended on "WebM transcoding doesn't exist".

## Rollout

1. Implement change 1 in `videoExporter.ts`.
2. Build + run surfer.mkv → WebM through the sample app.
3. If audio comes out wrong, fix the audio attach path (change 2).
4. Implement dropdown widening (change 3).
5. Run the validation matrix (change 4).
6. `npm run validate:muxers` to confirm no remux regression.
