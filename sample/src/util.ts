/**
 * Shared helpers used by every sample scenario.
 *
 * - `loadVideoMetadata`: open a video File with the appropriate demuxer and
 *   return its `VideoDetails`.
 * - `runExport`: build the export inputs from a Composition, pick a muxer,
 *   run VideoExporter, and return the resulting Blob.
 * - `downloadBlob`: trigger a browser download for an exported video.
 * - `formatMs`: pretty-print milliseconds as `mm:ss`.
 */

import {
  Composition,
  MP4Muxer,
  WebMMuxer,
  VideoExporter,
  detectOutputFormat,
} from '@videolab/core';
import type {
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

export interface ExportProgress {
  percentage: number;
  currentSegment: number;
  totalSegments: number;
}

export async function runExport(
  composition: Composition,
  onProgress?: (p: ExportProgress) => void
): Promise<Blob> {
  const videoSegments = composition.buildVideoSegmentsForExport();
  const audioTracks = composition.buildAudioTracksForExport();
  const mediaItems = composition.getAll();

  if (videoSegments.length === 0) {
    throw new Error('No video segments to export.');
  }

  // Use the first video's resolution as the export resolution.
  const firstVideoItem = composition.getVideoMedia()[0];
  const firstAsset = composition.getAsset(firstVideoItem.fileAssetGuid)!;
  const firstDetails = composition.getVideoDetails(firstAsset.guid)!;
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
      composition.getFileForMediaItem(item.guid),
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
  composition: Composition,
  hint: string
): string {
  const videoSegments = composition.buildVideoSegmentsForExport();
  const outputFormat = detectOutputFormat(videoSegments, composition.getAll());
  const ext = outputFormat.containerFormat === 'webm' ? 'webm' : 'mp4';
  return `${hint}.${ext}`;
}
