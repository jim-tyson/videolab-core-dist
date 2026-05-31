/**
 * Scenario - Clip out a selected segment.
 *
 * Loads a single video and lets the user pick a source-time range with
 * a dual-handle slider. The selected segment is REMOVED from the
 * output. What remains is at most two parts: the head (before the
 * removed segment) and the tail (after the removed segment). Each part
 * exports as its own file, or enable "Stitch output" to concatenate
 * them into a single video.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import {
  downloadBlob,
  outputFileNameFor,
  runExport,
  stitchExportedBlobs,
} from '../util';

/** Minimum source length (ms) of any individual part to keep exports valid. */
const MIN_PART_MS = 100;

interface Part {
  label: string;
  sourceStartMs: number;
  sourceEndMs: number;
}

function buildParts(
  totalMs: number,
  segStartMs: number,
  segEndMs: number
): Part[] {
  const parts: Part[] = [];
  if (segStartMs > 0) {
    parts.push({
      label: 'part1-head',
      sourceStartMs: 0,
      sourceEndMs: segStartMs,
    });
  }
  if (segEndMs < totalMs) {
    parts.push({
      label: `part${parts.length + 1}-tail`,
      sourceStartMs: segEndMs,
      sourceEndMs: totalMs,
    });
  }
  return parts;
}

export function renderClipScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Removes a chosen section of the video. The range slider selects
      the source-time window to delete; the remaining head and tail
      (if any) export at 1.0x. Each part downloads as a separate file,
      or enable "Stitch output" to concatenate them into a single
      video. The slider defaults to a quarter-length segment centered
      in the video.
    </p>

    <div id="clip-picker-host"></div>
    <div id="clip-range-host"></div>

    <div class="field">
      <label>
        <input type="checkbox" id="clip-stitch" />
        Stitch output to single video
      </label>
    </div>

    <button class="action" id="clip-export" disabled>Export all parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#clip-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);
  const stitchCheckbox = host.querySelector<HTMLInputElement>('#clip-stitch')!;

  function refreshExportLabel(): void {
    const singleOutput = stitchCheckbox.checked || stitchCheckbox.disabled;
    exportBtn.textContent = singleOutput ? 'Export video' : 'Export all parts';
  }

  function refreshStitchAvailable(): void {
    const totalMs = details?.duration ?? 0;
    // Multi-part output exists when the removed segment leaves both a
    // head and a tail (i.e. range is strictly inside the video).
    const multiPart =
      totalMs > 0 && range.startMs > 0 && range.endMs < totalMs;
    const wasDisabled = stitchCheckbox.disabled;
    stitchCheckbox.disabled = !multiPart;
    if (!multiPart) stitchCheckbox.checked = true;
    else if (wasDisabled) stitchCheckbox.checked = true;
    refreshExportLabel();
  }

  stitchCheckbox.addEventListener('change', refreshExportLabel);

  const range = createTimeRangeSlider({
    label: 'Segment to remove',
    onChange: () => refreshStitchAvailable(),
  });
  host.querySelector<HTMLDivElement>('#clip-range-host')!.replaceWith(range.element);
  refreshStitchAvailable();

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'clip',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        // Default to a 1/4-length segment centered in the video.
        const segLen = d.duration / 4;
        const start = (d.duration - segLen) / 2;
        const end = start + segLen;
        range.setRange(start, end);
        exportBtn.disabled = false;
      } else {
        range.setDuration(0);
        exportBtn.disabled = true;
      }
      refreshStitchAvailable();
    },
  });
  host.querySelector<HTMLDivElement>('#clip-picker-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  async function exportOne(
    part: Part,
    index: number,
    total: number
  ): Promise<{ blob: Blob; fileName: string }> {
    // ============================================================
    //  This is where the magic begins
    // ============================================================
    const composer = new VideolabComposer(`Clip sample - ${part.label}`);
    const sourceLen = part.sourceEndMs - part.sourceStartMs;

    const guid = composer.addVideoMedia(
      file!.name,
      file!.size,
      0,
      sourceLen,
      details!,
      file!,
      file!.type || 'video/mp4'
    );
    composer.updateMedia(guid, {
      trimStartMs: part.sourceStartMs,
      durationMs: sourceLen,
    });

    const blob = await runExport(
      composer,
      (p) =>
        statusBar.setProgress(
          p.percentage,
          `Exporting ${part.label} (${index}/${total}) - segment ${p.currentSegment}/${p.totalSegments}`
        )
    );
    const fileName = outputFileNameFor(composer, part.label);
    return { blob, fileName };
  }

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    const totalMs = details.duration;

    // Snap the user's range to valid bounds.
    let segStart = Math.max(0, Math.min(totalMs, range.startMs));
    let segEnd = Math.max(segStart, Math.min(totalMs, range.endMs));
    if (segEnd - segStart < MIN_PART_MS) {
      statusBar.setError('Selected segment is too short to remove.');
      return;
    }
    // Avoid sub-MIN_PART_MS head/tail slivers - extend the removed
    // segment to the boundary so we don't emit tiny parts.
    if (segStart > 0 && segStart < MIN_PART_MS) segStart = 0;
    if (segEnd < totalMs && totalMs - segEnd < MIN_PART_MS) segEnd = totalMs;

    const parts = buildParts(totalMs, segStart, segEnd);
    if (parts.length === 0) {
      statusBar.setError('Nothing left to export after removing the segment.');
      return;
    }

    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      const results: { blob: Blob; fileName: string }[] = [];
      for (let i = 0; i < parts.length; i++) {
        statusBar.setProgress(0, `Exporting ${parts[i].label}`);
        const r = await exportOne(parts[i], i + 1, parts.length);
        results.push(r);
      }
      if (stitchCheckbox.checked && results.length > 1) {
        statusBar.setProgress(0, 'Stitching parts');
        const stitched = await stitchExportedBlobs(
          results,
          'clip-stitched',
          (p) =>
            statusBar.setProgress(
              p.percentage,
              `Stitching - segment ${p.currentSegment}/${p.totalSegments}`
            )
        );
        downloadBlob(stitched.blob, stitched.fileName);
        statusBar.setStatus(
          `Done. Saved ${stitched.fileName} (${(stitched.blob.size / 1024 / 1024).toFixed(2)} MB).`
        );
      } else {
        for (const r of results) downloadBlob(r.blob, r.fileName);
        const summary = results
          .map((r) => `${r.fileName} (${(r.blob.size / 1024 / 1024).toFixed(2)} MB)`)
          .join(', ');
        statusBar.setStatus(`Done. Saved ${summary}.`);
      }
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
