`@videolab/core` is a pure, UI-agnostic browser video processing pipeline built on WebCodecs. It provides demuxers, muxers, codec services, a frame pipeline, an audio pipeline, an export orchestrator, and a project data model (`VideolabComposer`) - all without taking any dependency on a UI framework.

- **Package:** `@videolab/core`
- **Version:** 1.11.3
- **License:** Commercial licenses are available (proprietary)
- **Module formats:** ESM (`dist/index.js`), CJS (`dist/index.cjs`), Types (`dist/index.d.ts`)
- **Runtime:** Browsers with WebCodecs (Chrome/Edge 94+, Safari 16.4+, Firefox 130+)

---

## Table of contents

1. [Quick start](#quick-start)
2. [Installation & browser requirements](#installation--browser-requirements)
3. [High-level architecture](#high-level-architecture)
4. [Host configuration (`configure()`)](#host-configuration-configure)
5. [The `VideolabComposer` class: full API reference](#the-videolabcomposer-class-full-api-reference)
6. [Core types reference](#core-types-reference)
7. [Demuxers](#demuxers)
8. [Muxers](#muxers)
9. [Remux](#remux)
10. [Codec services](#codec-services)
11. [Frame pipeline](#frame-pipeline)
12. [Audio pipeline](#audio-pipeline)
13. [Export pipeline](#export-pipeline)
14. [Utilities](#utilities)
15. [Internal logger](#internal-logger)
16. [Serialization](#serialization)
17. [Sample application](#sample-application)
18. [Full public export surface](#full-public-export-surface)

---

## Quick start


```ts
import {
  configure,
  VideolabComposer,
  MP4Demuxer,
  runExport,
} from '@videolab/core';

// 1. Configure the library (logger, asset resolver, font resolver are all optional)
configure({
  logger: {
    message: (m) => console.log(`[videolab] ${m.type}: ${m.text}`),
    progress: (p) => console.log(`progress ${p.percentage}%`),
  },
});

// 2. Read metadata from a source file
const demuxer = new MP4Demuxer(file);
const details = await demuxer.getDetails();

// 3. Build a project with the composer
const composer = new VideolabComposer('Hello world');
composer.addVideoMedia(file.name, file.size, 0, details.duration, details, file, file.type);

// 4. Export. `runExport` returns the resulting Blob plus the chosen container.
const { blob, fileExtension } = await runExport(composer, {
  onProgress: (info) => console.log(`progress ${info.percentage}%`),
});
```

Need more control (custom muxer, custom resolution logic, alternate audio extraction strategy)? See [Export pipeline](#export-pipeline) for the low-level building blocks `runExport` is composed of: `AudioExtractionService.attachSourceAudioForAll`, `composer.buildVideoSegmentsForExport()`, `composer.buildAudioTracksForExport()`, `detectOutputFormat`, `MP4Muxer` / `WebMMuxer`, and `VideoExporter`.

---

## Installation & browser requirements

```bash
npm install @videolab/core
```

**Browser requirements:**

- WebCodecs (`VideoDecoder`, `VideoEncoder`, `AudioDecoder`, `AudioEncoder`)
- `OffscreenCanvas` / 2D canvas context
- `createImageBitmap`
- ES2020 module support

The library is shipped as ESM, CJS, and TypeScript declarations. See [package.json](../package.json) for the exports map.

**Direct dependencies:** [`mp4-muxer`](https://www.npmjs.com/package/mp4-muxer), [`webm-muxer`](https://www.npmjs.com/package/webm-muxer), [`mp4box`](https://www.npmjs.com/package/mp4box).

---

## High-level architecture

```
host application
   │
   │ configure({ logger, assetResolver, fontResolver })
   ▼
┌────────────────────────────────────────────────────────────┐
│                       @videolab/core                       │
│                                                            │
│  ┌──────────────┐   ┌─────────────────┐   ┌────────────┐   │
│  │ Demuxers     │   │ VideolabComposer│   │ Muxers     │   │
│  │ MP4 / WebM   │   │ (project model) │   │ MP4 / WebM │   │
│  │ MKV / MOV    │   └─────────────────┘   └────────────┘   │
│  └──────┬───────┘            │                  ▲          │
│         │                    ▼                  │          │
│         │           ┌──────────────────┐        │          │
│         └──────────►│ VideoExporter    │────────┘          │
│                     │ orchestrator     │                   │
│                     └────────┬─────────┘                   │
│                              │                             │
│         ┌────────────────────┼────────────────────┐        │
│         ▼                    ▼                    ▼        │
│  ┌────────────┐    ┌─────────────────┐    ┌────────────┐   │
│  │ Frame      │    │ Audio pipeline  │    │ Codec      │   │
│  │ pipeline   │    │ Decoder/Mixer/  │    │ services   │   │
│  │ Decoder/   │    │ Encoder         │    │ H.264/H.265│   │
│  │ Encoder/   │    │ Extraction/MP3  │    │ VP8 / VP9  │   │
│  │ Compositor │    └─────────────────┘    └────────────┘   │
│  └────────────┘                                            │
└────────────────────────────────────────────────────────────┘
```

The library is pure code - no global state beyond the host config supplied via `configure()`. There is no DOM beyond `<canvas>` / `<video>` APIs already required by WebCodecs, and no React/UI framework coupling.

---

## Host configuration (`configure()`)

The library is intentionally agnostic about logging, asset delivery, and font resolution. Hosts register small callback interfaces at startup via `configure()`.

```ts
import { configure } from '@videolab/core';

configure({
  logger: {
    message: (msg) => console.log(msg.text),
    progress: (info) => updateProgressBar(info),
  },
  assetResolver: {
    resolveFrameImage: async (frameId) => fetchFrameBlob(frameId),
    resolveWatermarkImage: async () => fetchWatermarkBlob(),
  },
  fontResolver: (requested) => substituteFont(requested),
});
```

### `LibraryConfig`

```ts
interface LibraryConfig {
  logger?: LibraryLogger;
  assetResolver?: AssetResolver;
  fontResolver?: FontResolver;
  licenseKey?: string;
}
```

All fields are optional. The library degrades gracefully when callbacks are absent (logging becomes a no-op; frame overlays are skipped; watermarking is skipped; font names pass through unchanged).

`licenseKey` unlocks the library's licensed mode. License verification is
asynchronous; `configure()` returns immediately, and the export pipeline
internally awaits verification before applying any unlicensed-mode gate. See
[License](#license) for what changes between licensed and unlicensed mode, and
how to obtain a key.

### `LibraryLogger`

```ts
type LibraryMessageType = 'log' | 'warn' | 'error' | 'debug';

interface LibraryMessage {
  text: string;
  type: LibraryMessageType;
  timestamp: number; // epoch ms
}

interface LibraryProgressInfo {
  percentage: number;
  frameProcessed: number;
  totalFrames: number;
  elapsedTimeMs: number;
  estimatedTimeRemainingMs: number;
}

interface LibraryLogger {
  message?: (message: LibraryMessage) => void;
  progress?: (progress: LibraryProgressInfo) => void;
}
```

### `AssetResolver`

```ts
interface AssetResolver {
  /** Resolve a frame overlay image referenced by `FrameChildItem.frameId`. */
  resolveFrameImage?: (frameId: string) => Promise<string | Blob | null>;

  /** Resolve the watermark image used when `VideoExportOptions.watermarkEnabled`. */
  resolveWatermarkImage?: () => Promise<string | Blob | null>;
}
```

Returning a string is treated as a URL (the library fetches it); returning a `Blob` is used directly; returning `null` skips the feature.

### `FontResolver`

```ts
type FontResolver = (requestedFontName: string) => string;
```

Receives a user-facing font family name (as stored in `TitleConfig.font`), returns a CSS font family string suitable for `ctx.font`. Default behavior is identity.

### Reading the current configuration

```ts
import { getLogger, getAssetResolver, getFontResolver } from '@videolab/core';
```

These are primarily used internally but exposed for advanced hosts.

---

## The `VideolabComposer` class: full API reference

`VideolabComposer` is the primary access point and library-owned data model for a video project. It owns:

- a list of **file assets** (`AnyFileAsset[]`) - pure metadata + an optional runtime `File`
- a list of **media items** (`MediaItem[]`) - the timeline (videos, audio tracks, image overlays, titles)
- a **mutation event channel** for hosts to react to changes
- **serialization** (`toJSON()` / `fromJSON()`) for `.videolab` project files
- **export builders** that translate the model into the inputs expected by `VideoExporter`

It has no DOM, no React, no file system access, no audio extraction logic, no telemetry. Hosts wrap it with their own undo/redo, selection, persistence, and audio extraction concerns.

Source: [src/composer/composer.ts](../src/composer/composer.ts).

### Construction

```ts
const composer = new VideolabComposer(projectName?: string);
```

`projectName` defaults to `''`. The public field `projectName: string` may be reassigned at any time.

### Event channel

```ts
type VideolabComposerEventKind =
  | 'media-added'
  | 'media-updated'
  | 'media-removed'
  | 'project-loaded';

interface VideolabComposerEvent {
  kind: VideolabComposerEventKind;
  guid?: string;
  fileName?: string;
}

type VideolabComposerListener = (event: VideolabComposerEvent) => void;
```

#### `subscribe(listener) → unsubscribe`

```ts
const unsub = composer.subscribe((evt) => console.log(evt));
// later
unsub();
```

Listener errors are caught and logged to `console.error`; one bad listener never blocks another.

### Asset queries

| Method | Returns |
| --- | --- |
| `getAllAssets()` | `AnyFileAsset[]` - shallow copy of all stored assets |
| `getAsset(guid)` | `AnyFileAsset \| undefined` |
| `getAssetForMediaItem(item)` | `AnyFileAsset \| undefined` (`undefined` for title items) |
| `getVideoAsset(guid)` | `VideoFileAsset \| undefined` (only when asset is a video) |
| `getFileForMediaItem(itemGuid)` | `File \| undefined` - runtime `File` on the backing asset |
| `getVideoDetails(assetGuid)` | `VideoDetails \| undefined` - back-compat translation from `VideoFileAsset` |

### Asset mutations

| Method | Description |
| --- | --- |
| `addAsset(asset)` | Pushes a pre-built `AnyFileAsset`; generates a GUID if missing. Returns the GUID. |
| `removeAsset(guid)` | Removes the asset (no orphan-cleanup of media items). |
| `updateAsset(guid, updates)` | Shallow-merges `Partial<AnyFileAsset>` onto a stored asset. |
| `updateVideoAssetDetails(assetGuid, details)` | Refreshes a video asset's codec, tracks, size, and duration from a fresh `VideoDetails`. |

### Media queries

| Method | Returns |
| --- | --- |
| `getAll()` | `MediaItem[]` - shallow copy of every top-level item |
| `getVideoMedia()` | `VideoMediaItem[]` |
| `getAudioItems()` | `AudioMediaItem[]` (standalone audio only - excludes video-attached audio children) |
| `getImageItems()` | `ImageMediaItem[]` |
| `getTitleItems()` | `TitleMediaItem[]` |
| `findByGuid(guid)` | `MediaItem \| undefined` (top-level only) |
| `findByGuidDeep(guid)` | `MediaItem \| VideoChildItem \| undefined` (also searches nested children) |
| `findByGroupId(groupId)` | `VideoMediaItem[]` - videos sharing a group ID |
| `findByFileName(fileName)` | First non-title item backed by an asset with `fileName` |
| `filterMedia(pred)` / `someMedia(pred)` / `countMedia(pred)` / `forEachMedia(cb)` | Standard array-style helpers over top-level media |
| `mediaCount` (getter) | `number` - top-level item count |
| `getMediaItemFileName(item)` | Display name: asset filename, or `titleConfig.text` for titles |

### Media mutations (top-level)

| Method | Description |
| --- | --- |
| `updateMedia(guid, updates)` | Shallow-merges `Partial<MediaItem>` onto a top-level item; emits `media-updated`. |
| `updateMediaDeep(guid, updates)` | Same as above but also searches nested `VideoChildItem`s. |
| `pushMedia(item)` | Append a fully-formed `MediaItem`; emits `media-added`. Returns the GUID. |
| `removeFromTimeline(guid)` | Remove a top-level item only; emits `media-removed`. Asset is preserved. |
| `removeWhere(predicate)` | Bulk-remove top-level items; emits `media-removed` for each. |
| `clear()` | Removes all media items and assets; emits a `media-removed` for each item. |

### High-level adders

These are the most common entry points for building a timeline.

#### `addVideoMedia(fileName, fileSize, startTime, duration, details, file?, mimeType?) → string`

Adds a `VideoMediaItem`. Reuses an existing video asset that matches `fileName`, otherwise creates one from `details`. Z-index is auto-assigned: 0 when not overlapping any other video, otherwise `max(peer.zIndex)+1`.

```ts
const videoGuid = composer.addVideoMedia(
  file.name,
  file.size,
  /* startTime  */ 0,
  /* duration   */ details.duration,
  /* details    */ details,
  /* file       */ file,
  /* mimeType?  */ file.type
);
```

#### `addImageMedia(fileName, fileSize, file, startTimeMs, durationMs, x, y, width, height, zIndex, mimeType?, effectType?, border?, shadow?, rotation?) → string`

Adds an `ImageMediaItem` at a fixed position. `x`, `y`, `width`, `height` are percentages of the base video (0–100). `zIndex` is supplied explicitly (not auto-computed).

```ts
composer.addImageMedia(
  imageFile.name, imageFile.size, imageFile,
  /* startTimeMs */ 5000,
  /* durationMs  */ 3000,
  /* x */ 25, /* y */ 25,
  /* width */ 50, /* height */ 50,
  /* zIndex */ 1,
  imageFile.type
);
```

#### `addAudioMedia(fileName, fileSize, file, startTimeMs, durationMs, maxDurationMs, volume, zIndex, mimeType?, amplitude?, prompt?) → string`

Adds a standalone `AudioMediaItem` (background track / replacement audio).

```ts
composer.addAudioMedia(
  audioFile.name, audioFile.size, audioFile,
  /* startTimeMs */ 0,
  /* durationMs  */ 30_000,
  /* maxDurationMs */ audioDurationMs,
  /* volume */ 100,
  /* zIndex */ 0,
  audioFile.type
);
```

#### `addTitleMedia(fileName, startTime, duration, titleConfig) → string`

Adds a `TitleMediaItem`. Backed by no asset - title text/styling lives in `titleConfig`. Z-index is auto-computed against videos and titles.

```ts
composer.addTitleMedia('Opening title', 0, 4000, {
  text: 'Hello, world',
  font: 'sans-serif',
  fontSize: 72,
  backgroundColor: 'transparent',
  textColor: '#fff',
  animation: 'topDown',
  textAlign: 'center',
  bold: true, italic: false, strikethrough: false,
  shadowEnabled: false, shadowOffset: 0, shadowColor: '#000',
});
```

#### `attachVideoAudio(videoGuid, audio) → string | null`

Attaches a pre-built `AudioChildItem` (e.g. host-extracted audio) to a video. The composer itself does not perform audio extraction: hosts either build the `AudioChildItem` themselves, or call `AudioExtractionService.attachSourceAudioForAll(composer)` (see [Audio pipeline](#audio-pipeline)) to attach source audio for every video in one step. Returns `null` when the parent is missing or already has audio attached.

### Child-item mutations (videos & audio)

#### `addTransition(transitionType, startTime, duration) → string | null`

Adds a transition to the topmost video at `startTime`. `addTransition` is smart about the anchor:

- Start transitions (`*In`) snap to `parentVideo.startTimeMs`.
- End transitions (`*Out`) snap to `parentVideo.startTimeMs + parentVideo.durationMs - 5000` (clamped).

Returns `null` if no video covers `startTime`, or if the same transition type already exists on that video.

#### `addFrame(frameId, startTime, duration) → string | null`

Adds (or replaces) a frame overlay on a video. Only one frame per video; an existing frame is replaced rather than appended. `frameId` is later passed to the configured `AssetResolver.resolveFrameImage()`.

#### `removeFrame(videoGuid)`

Removes the frame overlay (if any) from a video and emits `media-removed`.

#### `addBleep(parentGuid, bleepKind, startTimeMs, durationMs, guid?) → string | null`

Attaches a bleep (silent or tone) to a video or audio item's audio track. `startTimeMs` is **parent-relative**. `durationMs` is clamped to ≥ 50 ms. Returns the new bleep's GUID, or `null` if the parent is not a video or audio item.

```ts
type BleepKind = 'silent' | 'tone';
```

#### `removeBleep(parentGuid, bleepGuid)` / `updateBleepDuration(parentGuid, bleepGuid, durationMs)` / `getBleeps(parentGuid)` / `getAllBleeps()`

Standard CRUD over bleeps. Duration is clamped to `[50, 30000]` ms.

#### `getAllTransitions()` / `getAllFrames()`

Returns every transition / frame from every video and title, each tagged with `parentVideoGuid`.

### Removal

#### `removeMedia(guid, removeOrphanedAsset = false)`

Removes a top-level item **or** a nested child by GUID. When `removeOrphanedAsset` is true and no remaining media references the removed item's asset, the asset is removed too.

### Export builders

These translate the composer's internal state into the inputs `VideoExporter` expects.

#### `buildVideoSegmentsForExport() → VideoExportSegment[]`

Sorted by `startTimeMs`. Includes:

- Every `VideoMediaItem` whose backing asset has a `file` attached.
- Every `TitleMediaItem` (with `isTitle: true` and an empty `File` placeholder).

#### `buildAudioTracksForExport() → AudioExportTrack[]`

Includes:

- Each video's attached `AudioChildItem`, capped to the parent's duration, with the parent's `speed` and `isReversed`, and any sibling bleeps attached.
- Each standalone `AudioMediaItem`.

Video items with no attached `AudioChildItem` contribute no audio. Call `AudioExtractionService.attachSourceAudioForAll(composer)` before this method to auto-attach each video's source audio (see [Audio pipeline](#audio-pipeline)).

### Serialization

```ts
const data: ProjectData = composer.toJSON();
const restored = VideolabComposer.fromJSON(data);
const fromFile = await VideolabComposer.fromProjectFile(file); // .videolab JSON
```

- `toJSON()` strips runtime-only fields (`demuxer`, `file`, `cachedAllVideoFrames`), converts `Uint8Array` codec data to base64 (`*64` fields), and removes audio children from video items (hosts re-extract on load).
- `fromJSON()` re-hydrates base64 fields back into `Uint8Array`. `File` objects are **not** restored - hosts must re-attach them separately (e.g. via `updateAsset`).
- `fromProjectFile(file)` is a convenience wrapper that reads a `.videolab` JSON file from disk.

After `fromJSON()` (or `fromProjectFile()`), the composer emits a `project-loaded` event.

### Bonus: stand-alone helpers

Both are exported from the composer module:

```ts
import { videoDetailsToFileAsset, fileAssetToVideoDetails } from '@videolab/core';

const asset   = videoDetailsToFileAsset(guid, fileName, fileSize, mimeType, vd, file?);
const details = fileAssetToVideoDetails(asset);
```

Useful when integrating with existing data that uses `VideoDetails` directly.

---

## Core types reference

The library exposes a rich set of TypeScript types so hosts can write strongly-typed integrations.

### Media items ([src/types/mediaItem.ts](../src/types/mediaItem.ts))

```ts
interface MediaItemBase {
  guid: string;
  startTimeMs: number;
  durationMs: number;
  zIndex: number;
}

interface FileBackedMediaItem extends MediaItemBase {
  fileAssetGuid: string;
}

interface VideoMediaItem extends FileBackedMediaItem {
  type: 'video';
  trimStartMs: number;
  maxDurationMs: number;
  speed: number;
  groupId?: string;
  videoAudioVolume?: number;          // 0-100; 0 mutes the source audio track
  filters?: VideoFilterType[];
  items?: VideoChildItem[];           // transitions / frames / audio / bleeps
  isReversed?: boolean;
  overlayX?: number;                  // percentage 0-100
  overlayY?: number;
  overlayWidth?: number;
  overlayHeight?: number;
  overlayRotation?: number;            // degrees, rotated around the overlay's center
  isOverlayFullscreen?: boolean;
  preOverlayFullscreenX?: number;     // restored when toggling fullscreen off
  preOverlayFullscreenY?: number;
  preOverlayFullscreenWidth?: number;
  preOverlayFullscreenHeight?: number;
}

interface AudioMediaItem extends FileBackedMediaItem {
  type: 'audio';
  trimStartMs: number;
  maxDurationMs: number;
  volume: number;                     // 0 .. MAX_VOLUME
  amplitude?: number;
  isVideoAudio?: boolean;
  speed?: number;
  items?: BleepChildItem[];
}

interface ImageMediaItem extends FileBackedMediaItem {
  type: 'image';
  x: number; y: number;
  width: number; height: number;
  rotation?: number;
  effectType?: 'image' | 'text' | 'emoji' | 'sticker' | 'blur';
  blurShape?: BlurShape;
  blurIntensity?: number;
  morphShape?: MorphShape;
  fadeInDurationMs?: number;
  fadeOutDurationMs?: number;
  startTransitionType?: TransitionType;
  endTransitionType?: TransitionType;
  textEffectConfig?: TextEffectConfig;
  isFullscreen?: boolean;
  preFullscreenX?: number; preFullscreenY?: number;
  preFullscreenWidth?: number; preFullscreenHeight?: number;
  blinkIntervalMs?: number;
}

interface TitleMediaItem extends MediaItemBase {
  type: 'title';
  titleConfig: TitleConfig;
  items?: VideoChildItem[];
  isFreezeFrame?: boolean;
}

type MediaItem = VideoMediaItem | AudioMediaItem | ImageMediaItem | TitleMediaItem;
```

### Video child items

```ts
interface TransitionChildItem { type: 'transition'; transitionType: TransitionType; ... }
interface FrameChildItem      { type: 'frame'; frameId: string; ... }
interface AudioChildItem      { type: 'audio'; fileName: string; file?: File; ... }
interface BleepChildItem      { type: 'bleep'; bleepKind: BleepKind; ... }
type VideoChildItem = TransitionChildItem | FrameChildItem | AudioChildItem | BleepChildItem;
```

### File assets ([src/types/fileAsset.ts](../src/types/fileAsset.ts))

```ts
type FileAssetType = 'video' | 'audio' | 'image';

interface FileAsset {
  guid: string;
  fileName: string;
  fileSize: number;
  type: FileAssetType;
  mimeType: string;
  size: AssetSize;
  file?: File;                        // runtime only - not serialized
  prompt?: string;
}

interface PlayableFileAsset extends FileAsset {
  type: 'video' | 'audio';
  maxDurationMs: number;
  codec: string;
}

interface VideoFileAsset extends PlayableFileAsset {
  type: 'video';
  tracks: FileAssetTrack[];
  details: VideoAssetDetails;         // codec/timecode/frameRate/etc.
}

interface AudioFileAsset extends PlayableFileAsset { type: 'audio'; }
interface ImageFileAsset extends FileAsset         { type: 'image'; }

type AnyFileAsset = VideoFileAsset | AudioFileAsset | ImageFileAsset;
```

### Project / persistence ([src/types/project.ts](../src/types/project.ts))

```ts
interface ProjectData {
  projectName: string;
  assets: AnyFileAsset[];
  // (plus media items in the live model)
}

interface TitleConfig {
  text: string;
  font: string;                       // resolved via FontResolver at render time
  fontSize: number;
  backgroundColor: string;            // CSS color or 'transparent'
  backgroundImageFile?: File;         // runtime only
  backgroundImageFileName?: string;   // persisted path
  textColor: string;
  animation: TitleAnimationType;
  textAlign: TitleTextAlign;
  bold: boolean;
  italic: boolean;
  strikethrough: boolean;
  shadowEnabled: boolean;
  shadowOffset: number;
  shadowColor: string;
}

type TransitionType =
  | 'FadeIn' | 'FadeOut'
  | 'WipeDownIn' | 'WipeDownOut'
  | 'WipeUpIn'   | 'WipeUpOut'
  | 'WipeLeftIn' | 'WipeLeftOut'
  | 'WipeRightIn'| 'WipeRightOut'
  | 'ExplodeIn'  | 'ImplodeOut';

type TintColor = 'Red' | 'Blue' | 'Green';

type VideoFilterType =
  | 'BlackAndWhite' | 'Sepia' | 'Blur' | `Blur-${string}`
  | 'Brightness'    | 'Contrast' | 'Saturate' | 'Invert' | 'HueRotate'
  | 'Vintage'       | 'CoolTone' | 'WarmTone' | 'HighContrastBW' | 'Dreamy'
  | `Tint${TintColor}-${string}`;

function isStartTransition(t: TransitionType): boolean;       // ends with 'In'
function isEndTransition(t: TransitionType): boolean;         // ends with 'Out'
function hasSourceLengthConstraint(...): boolean;             // see source for details
```

### Effects ([src/types/effects.ts](../src/types/effects.ts))

```ts
type EffectType        = 'text' | 'emoji' | 'sticker' | 'title' | 'blur';
type BlurShape         = 'rectangle' | 'ellipse';
type MorphShape        = 'circle' | 'diamond' | 'triangle' | 'star'
                       | 'hexagon' | 'pentagon' | 'cross' | 'arrow';
type TitleAnimationType =
  | 'none' | 'topDown' | 'bottomUp' | 'fromLeft' | 'fromRight'
  | 'perspectiveCrawl' | 'captionsTop' | 'captionsMiddle' | 'captionsBottom';
type TitleTextAlign    = 'left' | 'center' | 'right';

interface TextEffectConfig { /* text, font, fontSize, color, bold, italic, ... */ }
```

### Timeline shapes

```ts
const MAX_CONTENT_ZINDEX: number;
const MAX_DROPPED_AUDIO_ZINDEX: number;
const MAX_VOLUME: number;
const SPLIT_ID: string;

interface TimelineItem { /* ... */ }
interface TimelineVideoMedia { /* ... */ }
interface TimelineAudioMedia { /* ... */ }
interface TimelineImageMedia { /* ... */ }
```

### Demuxer / muxer / codec ([src/types/demuxer.ts](../src/types/demuxer.ts), [src/types/muxer.ts](../src/types/muxer.ts), [src/types/codec.ts](../src/types/codec.ts))

```ts
type VideoCodecType = 'h264High' | 'h264Main' | 'h265' | 'vp8' | 'vp9' | 'unknown';

interface VideoDetails {
  fileName: string;
  fileSize: number;
  duration: number;             // ms
  videoCodec?: string;
  videoCodecPrivate?: Uint8Array;
  videoWidth?: number; videoHeight?: number;
  videoFrameRate?: number;
  videoDisplayWidth?: number; videoDisplayHeight?: number;
  videoRotation?: number;
  videoBitrate?: number;
  audioCodec?: string; audioChannels?: number; audioSampleRate?: number;
  audioBitrate?: number;
  tracks: TrackInfo[];
  // (plus *64 base64-encoded codec data for serialization)
}

interface VideoFrame {
  data: Uint8Array;
  timestamp: number;            // ms
  isKeyFrame: boolean;
  duration: number;             // ms
  compositionOffset?: number;   // ms; PTS - DTS for B-frames
  trackNumber?: number;
}

interface IVideoDemuxer {
  getDetails(): Promise<VideoDetails>;
  getTotalVideoFrameCount(onProgress?): Promise<number>;
  getVideoFrames(options?: FrameExtractionOptions): Promise<VideoFrame[]>;
  getAudioFrames(options?: FrameExtractionOptions): Promise<VideoFrame[]>;
  getCodecCapabilities(): Promise<CodecCapabilities>;
  getCodecFeatures(): Promise<DemuxerFeatures>;
  readonly codecType: VideoCodecType;
  getFile(): File;
}

interface IVideoMuxer {
  addFrame(frame: EncodedFrame): void;
  addFrames(frames: EncodedFrame[]): void;
  setVideoCodec(codec: string, codecPrivate?: Uint8Array): void;
  setAudioCodec?(codec, codecPrivate?, sampleRate?, channels?): void;
  generateVideo(): Blob;
}

interface EncodedFrame {
  data: Uint8Array;
  timestamp: number;
  isKeyFrame: boolean;
  duration: number;
  compositionOffset?: number;
  trackNumber?: number;
}

interface TiledImage {
  data: Uint8Array;             // RGBA
  width: number; height: number;
  startTimeMs: number; durationMs: number;
  x?: number; y?: number;
  overlayWidth?: number; overlayHeight?: number;
  zIndex: number;
  rotation?: number; opacity?: number;
  groupId?: string;
  isFrame?: boolean;
  blurShape?: 'rectangle' | 'ellipse';
  blurIntensity?: number;
  isFullscreen?: boolean;
  morphShape?: MorphShape;
  fadeInDurationMs?: number; fadeOutDurationMs?: number;
  startTransitionType?: string; endTransitionType?: string;
}
```

### Composer types ([src/types/composer.ts](../src/types/composer.ts))

```ts
interface VideoExportSegment {
  videoGuid: string;
  startTimeMs: number;
  trimStartMs: number;
  durationMs: number;
  videoSource: File;            // empty File for titles
  zIndex: number;
  filterCss: string;
  speed: number;
  isReversed?: boolean;
  overlayX?: number; overlayY?: number;
  overlayWidth?: number; overlayHeight?: number;
  overlayRotation?: number;
  isOverlayFullscreen?: boolean;
  isTitle?: boolean;
  titleConfig?: TitleConfig;
}

interface AudioExportTrack {
  id: string;
  fileName: string;
  startTimeMs: number; durationMs: number;
  volume: number; zIndex: number;
  trimStartMs: number; speed: number;
  isVideoAudio?: boolean;
  isReversed?: boolean;
  amplitude?: number;
  maxDurationMs?: number;
  audioFile?: File;
  bleeps?: BleepChildItem[];
}
```

---

## Demuxers

The library ships four demuxers, all implementing [`IVideoDemuxer`](#demuxer--muxer--codec-srctypesdemuxerts-srctypesmuxerts-srctypescodects):

| Class | File source |
| --- | --- |
| `MP4Demuxer` | `.mp4`, `.m4v` |
| `MOVDemuxer` | `.mov`, `.qt` (QuickTime) |
| `WebMDemuxer` | `.webm` |
| `MKVDemuxer` | `.mkv` (Matroska), plus `.mka` / `.mks` audio-only variants |

All accept a `File` in their constructor.

```ts
import { MP4Demuxer } from '@videolab/core';

const demuxer = new MP4Demuxer(file);
const details = await demuxer.getDetails();
const videoFrames = await demuxer.getVideoFrames();
const audioFrames = await demuxer.getAudioFrames();
const caps = await demuxer.getCodecCapabilities();
const features = await demuxer.getCodecFeatures();
console.log(demuxer.codecType); // 'h264High' | 'vp9' | ...
```

### Automatic demuxer selection - `getDemuxerForFile`

Hosts rarely need to pick a demuxer class by hand. `getDemuxerForFile(file)` (see
[src/utils/demuxerUtils.ts](../src/utils/demuxerUtils.ts)) inspects both the
`File`'s MIME type and its extension and constructs the matching demuxer:

```ts
import { getDemuxerForFile } from '@videolab/core';

const demuxer = getDemuxerForFile(file); // MP4Demuxer | MOVDemuxer | WebMDemuxer | MKVDemuxer
const details = await demuxer.getDetails();
```

Resolution order:

1. MIME `*mp4*`, or extension `.mp4` / `.m4v` → `MP4Demuxer`.
2. MIME `*quicktime*` / `*mov*`, or extension `.mov` / `.qt` → `MOVDemuxer`.
3. MIME `*webm*`, or extension `.webm` → `WebMDemuxer`.
4. MIME `*matroska*` / `*mkv*`, or extension `.mkv` / `.mka` / `.mks` → `MKVDemuxer`.
5. MIME `*avi*` / `*msvideo*`, or extension `.avi` → throws, since AVI uses the
   RIFF container format and has no demuxer implementation. The error message
   suggests converting the file first (HandBrake, `ffmpeg`, or an online
   converter).
6. Anything else falls back to `WebMDemuxer`.

Every scenario in the [sample app](#sample-application) and every internal
caller (`AudioExtractionService`, `VideoExporter`, the remuxer) goes through
`getDemuxerForFile` rather than constructing a demuxer class directly, so a
host only needs to hold onto the `File` and let the library route it to the
right container parser.

---

## Muxers

| Class | Container |
| --- | --- |
| `MP4Muxer` | `.mp4` (H.264 / H.265) |
| `WebMMuxer` | `.webm` (VP8 / VP9) |

Both implement `IVideoMuxer` and accept a `VideoEncodingOptions`-shaped constructor argument:

```ts
import { MP4Muxer, WebMMuxer } from '@videolab/core';

const muxer = new MP4Muxer({
  width: 1280,
  height: 720,
  duration: 30_000,
  videoCodec: 'V_MPEG4/ISO/AVC',
  // optional: audioCodec, audioCodecPrivate, audioChannels, audioSampleRate, ...
});
```

Most hosts feed muxers via `VideoExporter` rather than calling `addFrame` directly.

---

## Remux

The remuxer rewrites an MKV/MOV source into an MP4 or WebM container without re-encoding video when the contained codecs allow it. It is container-level work, no video decode or encode. Use it any time you have an MKV/MOV but need MP4/WebM (e.g. for `<video>` playback, `captureStream()`-based pipelines, MSE buffering, or generic file conversion).

```ts
import { isRemuxable, remuxFile } from '@videolab/core';

// One-shot: returns the chosen strategy, or null when no fast path exists
// (file is already native, codec combo needs full transcode, or the caller's
// overrides force a re-encode).
const strategy = await isRemuxable(file, {
  // optional: any overrides the caller plans to apply on export. If these
  // force a re-encode (resize, bitrate change, frame-rate change) the helper
  // returns null without probing.
  overrides: { width, height, bitrate, frameRate },
  source:    { width: srcWidth, height: srcHeight },
  // optional: require the host browser to natively play the result via
  // `HTMLVideoElement.canPlayType()`. Use this when the output feeds
  // straight into `<video>` or a captureStream() pipeline.
  requireBrowserPlayback: false,
  // optional: streaming destination. When set, sources the transport cannot
  // carry are rejected (returns null) so the caller falls back to transcode.
  // Currently supports `'webrtc'`, which rejects HEVC, 10-bit, and HDR.
  streaming: 'webrtc',
});

if (strategy) {
  const result = await remuxFile(file, {
    onProgress: (pct) => console.log(`remux progress: ${pct}%`),
  });
  if (result) {
    videoEl.src = URL.createObjectURL(result.blob);
  } else {
    // remuxFile() returned null (rare: audio extract failed). Fall back.
  }
} else {
  // no fast path - run the full export pipeline (runExport / VideoTranscoder)
}
```

### Routing rules

| Source container | Source video | Source audio | Output |
| --- | --- | --- | --- |
| `.mp4`, `.m4v`, `.webm` | any | any | `native` (no work) |
| `.mkv`, `.mka`, `.mks` | H.264 | AAC, Opus, none | `remux-mp4` |
| `.mov`, `.qt` | H.264 | AAC, Opus, none | `remux-mp4` |
| `.mkv`, `.mov` | H.264 | Vorbis, FLAC, MP3, other | `remux-mp4-transcode-audio` (audio → AAC) |
| `.mkv`, `.mka`, `.mks` | VP8, VP9, AV1 | Opus, Vorbis, none | `remux-webm` |
| `.mkv` | VP8, VP9, AV1 | AAC, FLAC, MP3, other | `remux-webm-transcode-audio` (audio → Opus) |
| anything else | (any other codec combo) | | `transcode` |

The `*-transcode-audio` strategies passthrough video and only decode/re-encode the audio track via WebCodecs. They remain dramatically faster than a full transcode but cost more than a pure remux.

### Lower-level helpers

`isRemuxable` is built on three smaller exports if you want to do the steps yourself:

| Function | Purpose |
| --- | --- |
| `isRemuxCandidateSource(file)` | Cheap extension test (mkv/mka/mks/mov/qt). |
| `requiresReencode(overrides, source?)` | True when overrides force a re-encode. |
| `probeRemuxStrategy(file, { requireBrowserPlayback, streaming })` | Reads container metadata and returns the full `RemuxStrategy` (including `native` and `transcode`). |

### Types

```ts
type RemuxStrategy =
  | { kind: 'native' }
  | { kind: 'remux-mp4'; reason: string }
  | { kind: 'remux-webm'; reason: string }
  | { kind: 'remux-mp4-transcode-audio'; reason: string; targetAudioCodec: 'aac' }
  | { kind: 'remux-webm-transcode-audio'; reason: string; targetAudioCodec: 'opus' }
  | { kind: 'transcode'; reason: string };

type StreamingType = 'webrtc';

interface IsRemuxableOptions {
  overrides?: ConvertOverrides;
  source?: { width?: number; height?: number };
  requireBrowserPlayback?: boolean;
  streaming?: StreamingType;
}

interface RemuxOptions {
  onProgress?: (percent: number) => void;
  requireBrowserPlayback?: boolean;
  streaming?: StreamingType;
}

interface RemuxResult {
  blob: Blob;
  mimeType: string;            // 'video/mp4' or 'video/webm'
  extension: 'mp4' | 'webm';
}
```

### File-size handling

The demuxers read the source via `SparseBuffer` (chunked `file.slice` reads), so source files can be much larger than 2 GB. The muxers assemble the output as a list of buffer slices (`generateVideoParts(): Uint8Array[]`) and the returned `Blob` is constructed from those parts, so no single contiguous `Uint8Array` of the full output is ever allocated. Multi-GB remuxes succeed as long as the browser's underlying Blob storage allows it.

Limits that still apply:

- **MP4 output**: the `mdat` box uses a 32-bit size field and `stco` uses 32-bit chunk offsets, so MP4 outputs above ~4 GiB will throw. Use `runExport()` with segmenting for larger MP4 outputs.
- **WebM output**: uses an unknown-size Segment element and per-cluster offsets, with no equivalent ceiling in practice.
- **Audio extraction failure**: `remuxFile` returns `null` and the caller should fall back to a full transcode.

Progress is normalized to 0-100: the first 50% covers demux, the second 50% covers mux.

### Low-level muxer streaming

Both `MP4Muxer` and `WebMMuxer` expose `generateVideoParts(): Uint8Array[]` alongside `generateVideo(): Blob`. The parts form is suitable for streaming directly to a `WritableStream` or `FileSystemWritableFileStream`:

```ts
const muxer = new MP4Muxer({ /* ... */ });
muxer.addFrames(frames);

const writable = await fileHandle.createWritable();
for (const part of muxer.generateVideoParts()) {
  await writable.write(part);
}
await writable.close();
```

---

## Codec services

```ts
import {
  CodecService,
  getWebCodecsCodec,
  getEncoderCodec,
  checkTranscodingSupport,
  H264_CODEC_FALLBACKS,
  isH264Codec,
  isH265Codec,
} from '@videolab/core';
```

- **`CodecService`** - runtime decoder/encoder probe and capability detection.
- **`getWebCodecsCodec(codecId)`** - normalize container codec IDs into WebCodecs strings.
- **`getEncoderCodec(target)`** - pick an encoder string for the desired output.
- **`checkTranscodingSupport(...)`** - verify the browser can transcode a given pair of codecs.
- **`H264_CODEC_FALLBACKS`** - ordered list of H.264 codec strings to try in sequence.
- **`isH264Codec(s)` / `isH265Codec(s)`** - simple guards on codec ID strings.

Public type:

```ts
interface CodecCapabilities {
  videoCodec: string;              // 'V_VP9', 'V_AVC', 'avc1', ...
  webCodecsCodec: string;          // 'vp09.00.10.08', 'avc1.42001e', ...
  webCodecsCodecVariants?: string[];
  requiresKeyframeAfterConfigure?: boolean;
  supportsH264WithoutCodecPrivate?: boolean;
}
```

---

## Frame pipeline

The frame pipeline handles decoding source frames, compositing overlays/effects, and re-encoding.

```ts
import {
  FrameDecoder,
  FrameDecoderManager,
  FrameEncoder,
  FrameProcessor,
  FrameCompositionService,
  compositeImagesOnFrame,
  compositeAndEncodeFrame,
  createImageBitmapFromRGBA,
  imageBitmapToRGBA,
  mediaItemsToTiledImages,
  getOverlaysAtTime,
  hasAnyOverlays,
  drawWatermark,
  resetWatermarkCache,
  decodeGifFrames,
  resolveGifFrameIndex,
  renderTextEffectToImage,
  bitmapToDataUrl,
  decodedFrameToDataUrl,
  createLoadingPlaceholder,
} from '@videolab/core';
```

Key responsibilities:

- **`FrameDecoder` / `FrameDecoderManager`** - wrap `VideoDecoder`, handle seeking, batched GOP decode for H.264, frame-by-frame for VP8/VP9.
- **`FrameEncoder`** - wraps `VideoEncoder` and applies keyframe policy.
- **`FrameCompositor`** family - canvas-based 2D blending of overlays (images, titles, frames).
- **`FrameCompositionService`** - keyframe / boundary detection for transitions between composite and non-composite regions.
- **`FrameProcessor`** - orchestrates decode → composite → encode for one shared encoder instance per export.
- **`drawWatermark` / `resetWatermarkCache`** - bottom-right watermark renderer. Uses `AssetResolver.resolveWatermarkImage()`.
- **`decodeGifFrames` / `resolveGifFrameIndex`** - animated GIF support for overlays.
- **`renderTextEffectToImage`** - rasterizes a `TextEffectConfig` to a transparent PNG (`{ blob, width, height }`), so hosts can build a positioned text overlay (`ImageMediaItem` with `effectType: 'text'`) without reimplementing canvas text rendering. Unlike title cards, positioned text overlays are plain image overlays: rasterize once, then `addImageMedia(..., effectType: 'text', ...)`. Honors the host's `FontResolver`, if configured.

### Watermark options

```ts
interface WatermarkOptions {
  opacity?: number;        // default 0.5
  paddingRight?: number;   // default 8 px
  paddingBottom?: number;  // default 3 px
  heightFraction?: number; // default 0.055 (5.5% of video height)
}
```

### Text overlay rasterization

```ts
function renderTextEffectToImage(config: TextEffectConfig): Promise<RenderedTextImage>;

interface RenderedTextImage {
  blob: Blob;
  width: number;
  height: number;
}
```

Typical host usage, positioning the rendered text as a rotatable image overlay:

```ts
const rendered = await renderTextEffectToImage(textEffectConfig);
const file = new File([rendered.blob], 'text-overlay.png', { type: 'image/png' });
const overlayGuid = composer.addImageMedia(
  file.name, file.size, file,
  startMs, durationMs,
  x, y, widthPct, heightPct,
  zIndex, 'image/png', 'text',
  undefined, undefined, rotation
);
composer.updateMedia(overlayGuid, { textEffectConfig });
```

---

## Audio pipeline

```ts
import {
  AudioDecoderService,
  AudioEncoderService,
  AudioMixer,
  AudioProcessor,
  AudioExtractionService,
  convertToAudioBuffer,
  MP3Parser,
} from '@videolab/core';

import type {
  LoadedAudio,
  RawAudioBuffers,
  AudioExtractionOptions,
  ExtractedAudio,
  MP3Frame,
  MP3Info,
} from '@videolab/core';
```

- **`AudioDecoderService` / `AudioEncoderService`** - WebCodecs `AudioDecoder`/`AudioEncoder` wrappers.
- **`AudioMixer`** - multi-track summation with per-track volume, z-index, and time positioning.
- **`AudioProcessor`** - top-level pipeline: decode source audio, load extra audio files, mix, encode. Auto-detects a "passthrough" fast path when source audio passes through unchanged.
- **`AudioExtractionService`** - extract a video's audio track into a `Blob` (e.g. for previewing or for hosts that want to persist `.wav` alongside `.videolab` projects). Also exposes `attachSourceAudioForAll(composer)`: for every video media item with no attached `AudioChildItem`, extract the source audio to WAV and attach it via `composer.attachVideoAudio()`. Idempotent (videos that already have audio attached are skipped), and non-fatal on failure (videos that cannot be decoded simply export without audio). Called automatically by the high-level [`runExport`](#runexportcomposer-options--promiserunexportresult) facade; hosts only need to call it directly when bypassing `runExport` (for example, before `composer.buildAudioTracksForExport()` in a custom pipeline).
- **`MP3Parser`** - pure-JS MP3 frame parser. Useful for measuring duration without decoding.

```ts
interface RawAudioBuffers {
  __isRawBuffers: true;
  channelBuffers: Float32Array[];
  sampleRate: number;
  numberOfChannels: number;
  numberOfFrames: number;
}

type LoadedAudio = AudioData | RawAudioBuffers;
```

---

## Export pipeline

The library offers two layers:

- **High-level facade `runExport(composer, options?)`** - the recommended entry point. Handles audio attach + segment build + container choice + muxer construction + exporter wiring in one call. Used by every sample scenario.
- **Low-level `VideoExporter`** - drop down to this when you need a custom muxer, custom progress aggregation, or a non-`VideolabComposer` data source.

```ts
import {
  runExport,
  outputExtensionFor,
  VideoExporter,
  VideoTranscoder,
  VideoAnalyzer,
  TitleCardRenderer,
  detectOutputFormat,
  estimateProcessingTime,
} from '@videolab/core';

import type {
  RunExportOptions,
  RunExportProgress,
  RunExportResult,
  VideoExportOptions,
  VideoSegmentInfo,
  OutputFormatDecision,
} from '@videolab/core';
```

### `runExport(composer, options?) → Promise<RunExportResult>`

Source: [src/export/runExport.ts](../src/export/runExport.ts).

```ts
interface RunExportOptions {
  width?: number;                          // defaults to first video's width (fallback 1280)
  height?: number;                         // defaults to first video's height (fallback 720)
  bitrate?: number;                        // encoder target bitrate (bps); defaults to a resolution-scaled value
  frameRate?: number;                      // encoder target fps; defaults to source frame rate
  containerFormat?: 'mp4' | 'webm';        // force output container
  watermarkEnabled?: boolean;              // requires AssetResolver.resolveWatermarkImage
  /**
   * Encoder speed/quality trade-off forwarded to the per-frame encoder.
   *  - 'quality'  (default): best output per bitrate, slower encode.
   *  - 'realtime': roughly 2-3x faster on hardware-encoder browsers, larger
   *    file for the same visual quality. Use for streaming-target exports.
   */
  encoderSpeed?: 'quality' | 'realtime';
  abortSignal?: AbortSignal;
  onProgress?: (info: RunExportProgress) => void;
  /**
   * When true (default), calls `AudioExtractionService.attachSourceAudioForAll(composer)`
   * before building tracks so each video's source audio is included in the export.
   * Set to false if the host has already attached audio or wants silent output.
   */
  attachSourceAudio?: boolean;
}

interface RunExportProgress {
  percentage: number;
  currentSegment: number;
  totalSegments: number;
  frameProcessed: number;
  totalFrames: number;
}

interface RunExportResult {
  blob: Blob;
  containerFormat: 'mp4' | 'webm';
  fileExtension: 'mp4' | 'webm';
}
```

Internally `runExport` does, in order:

1. `await AudioExtractionService.attachSourceAudioForAll(composer)` (unless `attachSourceAudio: false`).
2. `composer.buildVideoSegmentsForExport()` and `composer.buildAudioTracksForExport()`.
3. Picks `width` / `height` from `options`, or falls back to the first video item's resolution.
4. `detectOutputFormat(videoSegments, mediaItems)` for the container + target codec.
5. Constructs the matching `MP4Muxer` or `WebMMuxer`.
6. Constructs a `VideoExporter`, wires `getFileForItem` to `composer.getFileForMediaItem`, runs `export()`, and returns the resulting blob.

Throws when the composer has no exportable video segments.

### `outputExtensionFor(composer) → 'mp4' | 'webm'`

Returns the file extension `runExport` will produce for this composer, without running the export. Useful for naming the file ahead of time.

### `VideoExporter`

Source: [src/export/videoExporter.ts](../src/export/videoExporter.ts).

```ts
class VideoExporter {
  constructor(muxer: IVideoMuxer, options: VideoExportOptions);
  export(): Promise<Blob>;
  close(): Promise<void>;
}
```

```ts
interface VideoExportOptions {
  videoSegments: VideoSegmentInfo[];
  audioTracks: TimelineAudioMedia[];   // same shape as AudioExportTrack
  mediaItems: MediaItem[];
  getFileForItem: (item: MediaItem) => File | undefined;
  width: number;
  height: number;
  outputCodec: string;
  bitrate?: number;
  frameRate?: number;
  watermarkEnabled?: boolean;          // requires AssetResolver.resolveWatermarkImage
  encoderSpeed?: 'quality' | 'realtime';
  abortSignal?: AbortSignal;
  onProgress?: (info: {
    percentage: number;
    currentSegment: number;
    totalSegments: number;
    frameProcessed: number;
    totalFrames: number;
  }) => void;
}
```

`VideoSegmentInfo` is a slight superset of `VideoExportSegment` - the composer's `buildVideoSegmentsForExport()` output is structurally compatible.

The exporter:

1. Caches one demuxer + one `FrameDecoderManager` per unique source file.
2. Creates a **single shared `FrameProcessor`** (and thus a single WebCodecs `VideoEncoder`) so SPS/PPS / codec config stays consistent across all segments.
3. Snaps each segment's trim and duration to the nearest source keyframes (`VideoAnalyzer.snapToKeyframes`).
4. Synchronizes audio with the snapped video timing.
5. Streams overlays, transitions, watermark and titles through the canvas compositor when needed.
6. Sorts and interleaves final frames into the supplied muxer.

### `detectOutputFormat(videoSegments, mediaItems?) → OutputFormatDecision`

Picks `mp4` vs `webm` and a target codec based on the segments:

```ts
interface OutputFormatDecision {
  containerFormat: 'mp4' | 'webm';
  targetCodec: string;
  reason: string;
}
```

Rules of thumb:

- Multi-segment exports → always MP4 (simplifies A/V sync).
- Single WebM/MKV with overlays, left-trim, speed, or reverse → MP4 (H.264 transcode for reliability).
- Single WebM with no transcoding needed → WebM passthrough.

### Other export helpers

- **`VideoTranscoder`** - standalone codec → codec transcoding for a single file (no compositing).
- **`VideoAnalyzer`** - keyframe map and `snapToKeyframes()` utilities.
- **`TitleCardRenderer`** - renders animated title cards onto a canvas frame-by-frame; used by both the exporter and any host that wants preview thumbnails.
- **`estimateProcessingTime`** - rough wall-clock estimate for a planned export (best-effort, intended for UI).

---

## Utilities

```ts
import {
  buildResolutionPresets,
  calculateTransitionProgress,
  calculateWipeCoverage,
  calculateRevealRect,
  calculateRevealScale,
  getMorphClipPath,
  applyMorphClipToCanvas,
  generateGuid,
  uint8ArrayToBase64,
  base64ToUint8Array,
  buildVideoFilterCss,
  parseTintFilter,
  parseBlurFilter,
  getAudioDuration,
  getAudioAmplitude,
  getAudioMetadata,
  getVideoAudioAmplitude,
} from '@videolab/core';
```

- **`buildResolutionPresets()`** - common export resolutions (`540p`, `720p`, `1080p`, source).
- **`calculate*` (transition timing)** - pure-function geometry helpers for wipe / explode / implode animations.
- **`getMorphClipPath` / `applyMorphClipToCanvas`** - SVG clip-path generation for `MorphShape` overlays.
- **`generateGuid()`** - RFC4122-ish v4 GUID string.
- **`uint8ArrayToBase64` / `base64ToUint8Array`** - codec data round-tripping (used by `toJSON()`).
- **`buildVideoFilterCss(filters?)`** - convert a `VideoFilterType[]` into a single CSS `filter:` string.
- **`parseTintFilter` / `parseBlurFilter`** - destructure `'TintRed-60'` / `'Blur-12'` strings.
- **`getAudioDuration` / `getAudioAmplitude` / `getAudioMetadata` / `getVideoAudioAmplitude`** - host helpers for displaying audio waveforms / lengths.

---

## Internal logger

```ts
import { processingLogger } from '@videolab/core';
```

The library's internal `processingLogger` is exported for legacy hosts that prefer to subscribe directly rather than via `configure({ logger })`. New code should use `configure()`.

---

## Serialization

### `.videolab` project files

A `.videolab` file is JSON conforming to `ProjectData`:

```jsonc
{
  "projectName": "My Project",
  "assets": [
    {
      "guid": "…",
      "fileName": "clip.mp4",
      "fileSize": 1234567,
      "type": "video",
      "mimeType": "video/mp4",
      "size": { "width": 1920, "height": 1080 },
      "maxDurationMs": 30000,
      "codec": "avc1.42001e",
      "tracks": [ /* … codecPrivate stored as codecPrivate64 (base64) … */ ],
      "details": { /* timecodeScale, frameRate, audio*, … */ }
    }
  ],
  "media": [
    { "guid": "…", "type": "video",  "fileAssetGuid": "…", "startTimeMs": 0, "durationMs": 30000, "trimStartMs": 0, "maxDurationMs": 30000, "speed": 1, "zIndex": 0 },
    { "guid": "…", "type": "title",  "startTimeMs": 0, "durationMs": 3000, "zIndex": 1, "titleConfig": { /* … */ } }
  ]
}
```

Saving / loading:

```ts
const data = composer.toJSON();
const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
// ... write blob to disk via the host's persistence mechanism

const loaded = await VideolabComposer.fromProjectFile(file);
// or:
const data2 = JSON.parse(await file.text());
const loaded2 = VideolabComposer.fromJSON(data2);
```

**Important caveats**

- `File` handles are stripped on save. After loading, the host must re-attach `File`s to each asset:
  ```ts
  composer.updateAsset(assetGuid, { file: openedFile });
  ```
- Audio children on video items are stripped on save. After re-attaching `File`s on load, the host should re-extract audio: the simplest path is `await AudioExtractionService.attachSourceAudioForAll(composer)`.
- Codec-private bytes (`codecPrivate`, `codecState`, etc.) are stored as base64 in `*64` fields and re-hydrated on load.

---

## Sample application

The repo ships a small Vite + TypeScript sample app under [sample/](../sample/). It is the most up-to-date reference integration.

### Scenarios

The sample's left-side nav lists every scenario alphabetically by label. Grouped
by theme:

| Name | Source | Demonstrates |
| --- | --- | --- |
| Bleep audio | [bleeps.ts](../sample/src/scenarios/bleeps.ts) | Pick a start/end window and replace that window's audio with silence or a censor tone (`BleepKind`); the rest of the video plays untouched. |
| Clip segment | [clip.ts](../sample/src/scenarios/clip.ts) | Remove a selected source-time range; export the remaining head/tail parts separately or stitched into one file. |
| Converter | [converter.ts](../sample/src/scenarios/converter.ts) | Re-container/transcode with optional resize, bitrate, and frame-rate overrides; uses `remuxFile()` as a fast path when the source is MKV/MOV and no override forces re-encoding. |
| Crop | [crop.ts](../sample/src/scenarios/crop.ts) | Draw a rectangle over the preview to select a region; the region is either kept at native size within the source frame (partial range) or centered on black at a resolution close to the region (whole clip). |
| Extract audio | [extractAudio.ts](../sample/src/scenarios/extractAudio.ts) | `AudioExtractionService.extractAudioFromFile` extracts and downloads the source audio as WAV, with no composer or export pipeline involved. |
| Extract frames | [extract.ts](../sample/src/scenarios/extract.ts) | Seek an `HTMLVideoElement` to a start/end window at a chosen fps and download each captured frame as a PNG (browser-native capture, no library decoding APIs). |
| Filters | [filters.ts](../sample/src/scenarios/filters.ts) | Apply one of the library's `VideoFilterType` presets via the CSS-filter compositing pipeline. |
| Freeze frame | [freeze.ts](../sample/src/scenarios/freeze.ts) | Capture a single frame at a chosen time and hold it for a duration (audio keeps playing) by splitting the video and inserting the still as a title-card background. |
| Green screen | [greenScreen.ts](../sample/src/scenarios/greenScreen.ts) | Chroma-key a solid backdrop color out of the full-frame base video and composite a background image through it, with tolerance, edge softness, and spill-suppression controls. |
| Image overlay | [imageOverlay.ts](../sample/src/scenarios/imageOverlay.ts) | `addImageMedia` with x/y/width/height percentages, mid-clip start. |
| Replace audio | [audio.ts](../sample/src/scenarios/audio.ts) | Mute source audio (`videoAudioVolume: 0`) and add a replacement `addAudioMedia`. |
| Reverse | [reverse.ts](../sample/src/scenarios/reverse.ts) | Reverse a selected source-time range; a partial range is exported as up to three parts (forward head, reversed segment, forward tail). |
| Speed change | [speed.ts](../sample/src/scenarios/speed.ts) | Apply a speed multiplier to a selected range; a partial range is exported as up to three parts (1x head, sped segment, 1x tail). |
| Split | [split.ts](../sample/src/scenarios/split.ts) | Choose a single split point and export two files, `[0, splitMs)` and `[splitMs, duration)`. |
| Stitch videos | [stitch.ts](../sample/src/scenarios/stitch.ts) | Concatenate two videos end-to-end on one timeline. |
| Text | [text.ts](../sample/src/scenarios/text.ts) | `renderTextEffectToImage` rasterizes styled text to a transparent PNG added via `addImageMedia` (`effectType: 'text'`), so it shares position/size/rotation controls with any image overlay. |
| Titles | [titles.ts](../sample/src/scenarios/titles.ts) | `addTitleMedia` with the full set of `TitleAnimationType` animations and a transparent background. |
| Transitions | [transitions.ts](../sample/src/scenarios/transitions.ts) | `addTransition` for start (`*In`) and end (`*Out`) transition types. |
| Trim | [trim.ts](../sample/src/scenarios/trim.ts) | Two-thumb range slider, `updateMedia({ trimStartMs, durationMs })`, export. |
| Video overlay | [videoOverlay.ts](../sample/src/scenarios/videoOverlay.ts) | Self-overlay (PiP): overlay the same video on itself, top-left, 25% size, 20 px margin (converted to %), 1s lead-in and 1s tail-out. |

Each scenario follows the same shape:

1. File pickers + metadata loading via the shared `loadVideoMetadata` helper.
2. On export: build a `VideolabComposer`, populate the timeline, call the shared `runExport`, download the resulting blob.
3. Status bar + collapsible debug log via the components in [sample/src/components/](../sample/src/components/).

### Shared helpers - [sample/src/util.ts](../sample/src/util.ts)

```ts
loadVideoMetadata(file: File): Promise<VideoDetails>
runExport(composer: VideolabComposer, onProgress?): Promise<Blob>
outputFileNameFor(composer: VideolabComposer, hint: string): string
downloadBlob(blob: Blob, fileName: string): void
formatMs(ms: number): string
```

The sample's `runExport` is a thin wrapper around the library's `runExport` facade. It only exists to narrow the returned shape to a `Blob` and to project the rich progress info down to `(percentage, currentSegment, totalSegments)` for the sample's status bar:

```ts
import { runExport as libRunExport } from '@videolab/core';

export async function runExport(composer, onProgress?) {
  const { blob } = await libRunExport(composer, {
    onProgress: onProgress
      ? (info) =>
          onProgress({
            percentage: info.percentage,
            currentSegment: info.currentSegment,
            totalSegments: info.totalSegments,
          })
      : undefined,
  });
  return blob;
}
```

`outputFileNameFor` uses `outputExtensionFor(composer)` to append the correct `.mp4` / `.webm` extension.

### Library configuration

The sample bootstraps logging in [sample/src/main.ts](../sample/src/main.ts):

```ts
configure({
  logger: {
    message: (msg) => console.log(`[videolab] ${msg.type}: ${msg.text}`),
    progress: (info) => console.log(`[videolab] progress: ${info.percentage}%`),
  },
});
```

### Running the sample

```bash
# 1. From the repo root: install + build the library once
npm install
npm run build

# 2. From sample/
cd sample
npm install
npm run dev          # → http://localhost:5273
```

Open the page in a recent Chromium-based browser (WebCodecs required) and pick a scenario from the left-side nav.

---

### Project layout

```
videolab-core/
├── package.json
├── tsup.config.ts
├── tsconfig.json
├── README.md
├── documentation/
│   └── videolab-core.md          ← you are here
├── src/
│   ├── index.ts                  (full public surface)
│   ├── configure.ts              (host configuration)
│   ├── composer/composer.ts      (VideolabComposer)
│   ├── audio/                    (decoder, encoder, mixer, extraction, MP3 parser)
│   ├── codecs/                   (CodecService + H.264/H.265/VP8/VP9 helpers)
│   ├── export/                   (VideoExporter, VideoTranscoder, VideoAnalyzer, TitleCardRenderer)
│   ├── frames/                   (decode, encode, composite, watermark, GIF)
│   ├── internal/                 (processingLogger)
│   ├── muxers/                   (mp4 / webm / mkv / mov)
│   ├── types/                    (public type definitions)
│   └── utils/                    (guid, base64, audio, transitions, filters, …)
└── sample/                       (Vite + TS demo app)
```

---

## Full public export surface

For reference, here is everything exported from the package (mirrors [src/index.ts](../src/index.ts)).

### Values (classes, functions, constants)

```
configure
getAssetResolver, getFontResolver, getLogger
WebMDemuxer, MP4Demuxer, MKVDemuxer, MOVDemuxer, getDemuxerForFile
WebMMuxer, MP4Muxer
probeRemuxStrategy, remuxFile, isRemuxable,
  isRemuxCandidateSource, requiresReencode
CodecService, getWebCodecsCodec, getEncoderCodec, checkTranscodingSupport,
  H264_CODEC_FALLBACKS, isH264Codec, isH265Codec
FrameDecoder, FrameDecoderManager, FrameEncoder, FrameProcessor,
  FrameCompositionService,
  compositeImagesOnFrame, compositeAndEncodeFrame,
  createImageBitmapFromRGBA, imageBitmapToRGBA,
  mediaItemsToTiledImages, getOverlaysAtTime, hasAnyOverlays,
  drawWatermark, resetWatermarkCache,
  decodeGifFrames, resolveGifFrameIndex,
  renderTextEffectToImage,
  bitmapToDataUrl, decodedFrameToDataUrl, createLoadingPlaceholder
AudioDecoderService, AudioEncoderService, AudioMixer, AudioProcessor,
  AudioExtractionService, convertToAudioBuffer, MP3Parser
VideoExporter, VideoTranscoder, VideoAnalyzer, TitleCardRenderer,
  detectOutputFormat, estimateProcessingTime,
  runExport, outputExtensionFor
VideolabComposer, videoDetailsToFileAsset, fileAssetToVideoDetails
buildResolutionPresets,
  calculateTransitionProgress, calculateWipeCoverage,
  calculateRevealRect, calculateRevealScale,
  getMorphClipPath, applyMorphClipToCanvas,
  generateGuid,
  uint8ArrayToBase64, base64ToUint8Array,
  buildVideoFilterCss, parseTintFilter, parseBlurFilter,
  getAudioDuration, getAudioAmplitude, getAudioMetadata, getVideoAudioAmplitude
MAX_CONTENT_ZINDEX, MAX_DROPPED_AUDIO_ZINDEX, MAX_VOLUME, SPLIT_ID
isStartTransition, isEndTransition, hasSourceLengthConstraint
processingLogger
```

### Types

```
LibraryConfig, LibraryLogger, LibraryMessage, LibraryMessageType, LibraryProgressInfo,
AssetResolver, FontResolver,

IVideoDemuxer, VideoFrame, VideoDetails, TrackInfo, VideoCodecType,
CodecCapabilities, DemuxerFeatures, DecodedVideoFrame, RequestedFrameRange,
FrameExtractionOptions,

IVideoMuxer, EncodedFrame, TiledImage,

RemuxStrategy, RemuxOptions, RemuxProgressCallback, RemuxResult,

ProgressCallback, FrameProcessingProgress, FrameProcessorConfig,
FrameProcessingOptions, ProcessFramesResult,
DecodedFrame, CodecEncodedFrame, CodecEncoderOptions, EncoderServiceConfig,
IVideoCodec,

ExportResolution, VideoProcessingInfo, VideoProcessingSourceFile,
TimelineItem, TimelineAudioMedia, TimelineImageMedia, TimelineVideoMedia,

MediaItem, MediaItemBase, FileBackedMediaItem,
VideoMediaItem, AudioMediaItem, ImageMediaItem, TitleMediaItem,
VideoChildItem, TransitionChildItem, FrameChildItem, AudioChildItem,
BleepChildItem, BleepKind,

TitleConfig, TransitionType, VideoFilterType, TintColor, ProjectData,
BlurShape, MorphShape, TextEffectConfig, EffectType,
TitleAnimationType, TitleTextAlign,

CompositedImage, WatermarkOptions, RenderedTextImage,
LoadedAudio, RawAudioBuffers, AudioExtractionOptions, ExtractedAudio,
MP3Frame, MP3Info,

VideoExportOptions, VideoSegmentInfo, OutputFormatDecision,
RunExportOptions, RunExportProgress, RunExportResult,

VideolabComposerEvent, VideolabComposerEventKind, VideolabComposerListener,
VideoExportSegment, AudioExportTrack
```

---

## License

This library is unlicensed and remains the property of James Anthony. It is a copyrighted work and may not be used without express permission of the author. See [package.json](../package.json) and the root [README.md](../README.md).

### Licensed vs. unlicensed mode

The package works without any configuration, but `configure({ licenseKey })`
unlocks the library's licensed mode. The two modes only differ in one place -
[`VideoExporter.export()`](../src/export/videoExporter.ts):

| Export path | Unlicensed mode | Licensed mode |
| --- | --- | --- |
| Passthrough (single segment, matching codec, no overlays/filters/effects) | Unrestricted - output is unmodified. | Unrestricted. |
| Transcoding (multiple segments, overlays, trims, codec change, etc.) | A text watermark is drawn across every frame for the full export. | No watermark. |

Preview, editing, decoding, audio mixing, and every other part of the pipeline
behave identically in both modes.

### Purchasing a license

Commercial licenses for `@videolab/core` are available for purchase. To
discuss licensing terms and pricing, or to request a license key, contact the
repository owner by opening an issue at
[github.com/jim-tyson/videolab-core/issues](https://github.com/jim-tyson/videolab-core/issues).
