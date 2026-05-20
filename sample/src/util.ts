/**
 * Shared helpers used by every sample scenario.
 *
 * - `loadVideoMetadata`: open a video File with the appropriate demuxer and
 *   return its `VideoDetails`.
 * - `runExport`: build the export inputs from a VideolabComposer, pick a muxer,
 *   run VideoExporter, and return the resulting Blob.
 * - `downloadBlob`: trigger a browser download for an exported video.
 * - `formatMs`: pretty-print milliseconds as `mm:ss`.
 */

import {
  VideolabComposer,
  MP4Muxer,
  WebMMuxer,
  VideoExporter,
  AudioExtractionService,
  detectOutputFormat,
} from '@videolab/core';
import type {
  AudioChildItem,
  IVideoMuxer,
  VideoDetails,
  MediaItem,
} from '@videolab/core';

// Pull `getDemuxerForFile` indirectly: it isn't re-exported, so we replicate
// the small dispatch here. This keeps the sample independent of internal paths.
import {
  MP4Demuxer,
  WebMDemuxer,
  MKVDemuxer,
  MOVDemuxer,
} from '@videolab/core';
import type { IVideoDemuxer } from '@videolab/core';

function demuxerFor(file: File): IVideoDemuxer {
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  if (mime.includes('mp4') || name.endsWith('.mp4') || name.endsWith('.m4v')) {
    return new MP4Demuxer(file);
  }
  if (mime.includes('quicktime') || name.endsWith('.mov') || name.endsWith('.qt')) {
    return new MOVDemuxer(file);
  }
  if (mime.includes('webm') || name.endsWith('.webm')) {
    return new WebMDemuxer(file);
  }
  if (mime.includes('matroska') || name.endsWith('.mkv')) {
    return new MKVDemuxer(file);
  }
  return new WebMDemuxer(file);
}

export async function loadVideoMetadata(file: File): Promise<VideoDetails> {
  const demuxer = demuxerFor(file);
  return demuxer.getDetails();
}

// Extracted-audio cache. Audio extraction decodes the entire compressed file
// through Web Audio API to PCM, which is expensive. Memoize per source File so
// scenarios that reuse the same source (e.g. freeze, stitch) only pay once.
const extractedAudioCache = new WeakMap<
  File,
  Promise<{ file: File; durationMs: number }>
>();

async function extractAudioForFile(
  file: File
): Promise<{ file: File; durationMs: number } | null> {
  let promise = extractedAudioCache.get(file);
  if (!promise) {
    promise = (async () => {
      const demuxer = demuxerFor(file);
      const details = await demuxer.getDetails();
      if (!details.audioCodec) {
        throw new Error('no-audio');
      }
      const extracted = await AudioExtractionService.extractAudioAsWAV({
        demuxer,
        videoFileName: file.name,
      });
      return { file: extracted.file, durationMs: extracted.duration };
    })();
    extractedAudioCache.set(file, promise);
  }
  try {
    return await promise;
  } catch (err) {
    if ((err as Error).message === 'no-audio') {
      return null;
    }
    throw err;
  }
}

/**
 * Attaches the original audio track of a source video to a previously-added
 * video media item as an `AudioChildItem`. The library does not extract
 * audio automatically: hosts must extract it (here via
 * `AudioExtractionService`) and attach it via `attachVideoAudio`. Without
 * this step `buildAudioTracksForExport` produces no tracks for the video
 * and the export has silent audio.
 *
 * `trimStartMs` / `durationMs` should match the corresponding fields on
 * the video media item so the audio aligns with the trimmed video window.
 * Pass `startTimeOnTimelineMs` to position the audio in the same timeline
 * slot as the video. If the source has no audio track this is a no-op.
 */
export async function attachSourceAudio(
  composer: VideolabComposer,
  videoGuid: string,
  sourceFile: File,
  options: {
    startTimeOnTimelineMs: number;
    trimStartMs: number;
    durationMs: number;
  }
): Promise<void> {
  const extracted = await extractAudioForFile(sourceFile);
  if (!extracted) {
    return;
  }
  const audioChild: AudioChildItem = {
    guid: crypto.randomUUID(),
    type: 'audio',
    fileName: extracted.file.name,
    fileSize: extracted.file.size,
    startTimeMs: options.startTimeOnTimelineMs,
    durationMs: options.durationMs,
    trimStartMs: options.trimStartMs,
    maxDurationMs: extracted.durationMs,
    volume: 100,
    zIndex: 0,
    mimeType: 'audio/wav',
    file: extracted.file,
  };
  composer.attachVideoAudio(videoGuid, audioChild);
}

export interface ExportProgress {
  percentage: number;
  currentSegment: number;
  totalSegments: number;
}

export async function runExport(
  composer: VideolabComposer,
  onProgress?: (p: ExportProgress) => void
): Promise<Blob> {
  const videoSegments = composer.buildVideoSegmentsForExport();
  const audioTracks = composer.buildAudioTracksForExport();
  const mediaItems = composer.getAll();

  if (videoSegments.length === 0) {
    throw new Error('No video segments to export.');
  }

  // Use the first video's resolution as the export resolution.
  const firstVideoItem = composer.getVideoMedia()[0];
  const firstAsset = composer.getAsset(firstVideoItem.fileAssetGuid)!;
  const firstDetails = composer.getVideoDetails(firstAsset.guid)!;
  const width = firstDetails.videoWidth ?? 1280;
  const height = firstDetails.videoHeight ?? 720;

  const totalDuration = mediaItems.reduce(
    (max, m) => Math.max(max, m.startTimeMs + m.durationMs),
    0
  );

  // Let the library decide the output format (mp4 vs webm) and target codec.
  const outputFormat = detectOutputFormat(videoSegments, mediaItems);

  let muxer: IVideoMuxer;
  if (outputFormat.containerFormat === 'webm') {
    muxer = new WebMMuxer({
      width,
      height,
      duration: totalDuration,
      videoCodec: outputFormat.targetCodec,
    });
  } else {
    muxer = new MP4Muxer({
      width,
      height,
      duration: totalDuration,
      videoCodec: outputFormat.targetCodec,
    });
  }

  const exporter = new VideoExporter(muxer, {
    videoSegments,
    audioTracks,
    mediaItems: mediaItems as MediaItem[],
    getFileForItem: (item: MediaItem) =>
      composer.getFileForMediaItem(item.guid),
    width,
    height,
    outputCodec: outputFormat.targetCodec,
    onProgress: (info) => {
      onProgress?.({
        percentage: info.percentage,
        currentSegment: info.currentSegment,
        totalSegments: info.totalSegments,
      });
    },
  });

  return exporter.export();
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const ss = (totalSec % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

export function outputFileNameFor(
  composer: VideolabComposer,
  hint: string
): string {
  const videoSegments = composer.buildVideoSegmentsForExport();
  const outputFormat = detectOutputFormat(videoSegments, composer.getAll());
  const ext = outputFormat.containerFormat === 'webm' ? 'webm' : 'mp4';
  return `${hint}.${ext}`;
}
