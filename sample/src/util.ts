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
  getDemuxerForFile,
} from '@videolab/core';
import type { IVideoDemuxer, VideoDetails } from '@videolab/core';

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
  onProgress?: (p: ExportProgress) => void
): Promise<Blob> {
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
  return `${hint}.${outputExtensionFor(composer)}`;
}
