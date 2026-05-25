/**
 * Shared helpers used by every sample scenario.
 *
 * - `loadVideoMetadata`: open a video File with the appropriate demuxer and
 *   return its `VideoDetails`.
 * - `runExport`: thin wrapper around the library's `runExport` facade that
 *   returns just the resulting `Blob` and forwards a coarse progress callback.
 * - `outputFileNameFor`: pick a filename + extension for the downloaded file.
 * - `downloadBlob`: trigger a browser download for an exported video.
 * - `formatMs`: pretty-print milliseconds as `mm:ss`.
 */

import {
  VideolabComposer,
  runExport as libRunExport,
  outputExtensionFor,
  processingLogger,
  getDemuxerForFile,
} from '@videolab/core';
import type { IVideoDemuxer, VideoDetails, EncoderLatencyMode } from '@videolab/core';

export function demuxerFor(file: File): IVideoDemuxer {
  return getDemuxerForFile(file);
}

export async function loadVideoMetadata(file: File): Promise<VideoDetails> {
  const demuxer = getDemuxerForFile(file);
  return demuxer.getDetails();
}

export interface ExportProgress {
  percentage: number;
  currentSegment: number;
  totalSegments: number;
}

export async function runExport(
  composer: VideolabComposer,
  onExportProgress?: (p: ExportProgress) => void
): Promise<Blob> {
  const startTs = Date.now();
  const { blob } = await libRunExport(composer, {
    onProgress: (info) => {
      onExportProgress?.({
        percentage: info.percentage,
        currentSegment: info.currentSegment,
        totalSegments: info.totalSegments,
      });
    },
  });
  const elapsedMs = Date.now() - startTs;
  processingLogger.emit(`Export completed in ${formatEta(elapsedMs)}.`);
  return blob;
}

export interface RunExportExtraOptions {
  width?: number;
  height?: number;
  bitrate?: number;
  frameRate?: number;
  containerFormat?: 'mp4' | 'webm';
  encoderSpeed?: EncoderLatencyMode;
}

/**
 * Variant of `runExport` that forwards extra encoder/container overrides
 * to the underlying library facade.
 */
export async function runExportWithOptions(
  composer: VideolabComposer,
  options: RunExportExtraOptions,
  onExportProgress?: (p: ExportProgress) => void
): Promise<{ blob: Blob; fileExtension: 'mp4' | 'webm' }> {
  const startTs = Date.now();
  const { blob, fileExtension } = await libRunExport(composer, {
    ...options,
    onProgress: (info) => {
      onExportProgress?.({
        percentage: info.percentage,
        currentSegment: info.currentSegment,
        totalSegments: info.totalSegments,
      });
    },
  });
  const elapsedMs = Date.now() - startTs;
  processingLogger.emit(`Export completed in ${formatEta(elapsedMs)}.`);
  return { blob, fileExtension };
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

/**
 * Format an estimate as a short human-friendly string for the status-bar
 * ETA: under a minute as `Ns`, otherwise `MmSs`.
 */
export function formatEta(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const mm = Math.floor(totalSec / 60);
  const ss = totalSec % 60;
  return `${mm}m ${ss.toString().padStart(2, '0')}s`;
}

export function outputFileNameFor(
  composer: VideolabComposer,
  hint: string
): string {
  return `${hint}.${outputExtensionFor(composer)}`;
}

/**
 * Stitch a list of previously-exported blobs into a single video by
 * loading each one back through the demuxer and concatenating them on a
 * new timeline. Returns the resulting blob and a suggested filename.
 *
 * Used by multi-segment scenarios when the user enables "Stitch output".
 */
export async function stitchExportedBlobs(
  blobs: { blob: Blob; fileName: string }[],
  outputHint: string,
  onExportProgress?: (p: ExportProgress) => void
): Promise<{ blob: Blob; fileName: string }> {
  if (blobs.length === 0) {
    throw new Error('No segments to stitch.');
  }

  const composer = new VideolabComposer(`${outputHint} (stitched)`);
  let cursor = 0;

  for (const { blob, fileName } of blobs) {
    const mimeType = blob.type || 'video/mp4';
    const file = new File([blob], fileName, { type: mimeType });
    const details = await loadVideoMetadata(file);
    composer.addVideoMedia(
      file.name,
      file.size,
      cursor,
      details.duration,
      details,
      file,
      mimeType
    );
    cursor += details.duration;
  }

  const out = await runExport(composer, onExportProgress);
  const fileName = outputFileNameFor(composer, outputHint);
  return { blob: out, fileName };
}
