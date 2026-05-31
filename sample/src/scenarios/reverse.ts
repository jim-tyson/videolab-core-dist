/**
 * Scenario - Reverse a selected segment.
 *
 * Loads a single video and lets the user pick a source-time range to
 * play in reverse. If the range covers the full video, exports a
 * single reversed file. Otherwise the source is conceptually split
 * into up to three parts (head forward, selected segment reversed,
 * tail forward); each part is exported separately and downloaded.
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
  reversed: boolean;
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
      reversed: false,
    });
  }
  parts.push({
    label: parts.length === 0 ? 'part1-reversed' : `part${parts.length + 1}-reversed`,
    sourceStartMs: segStartMs,
    sourceEndMs: segEndMs,
    reversed: true,
  });
  if (segEndMs < totalMs) {
    parts.push({
      label: `part${parts.length + 1}-tail`,
      sourceStartMs: segEndMs,
      sourceEndMs: totalMs,
      reversed: false,
    });
  }
  return parts;
}

export function renderReverseScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Reverses a chosen section of the video. The range slider selects
      the source-time window to reverse; the remaining head and tail
      (if any) export forward at 1.0x. Each part downloads as a
      separate file, or enable "Stitch output" to concatenate them
      into a single file. With the range at the full duration, you
      get a single reversed export.
    </p>

    <div id="rv-picker-host"></div>
    <div id="rv-range-host"></div>

    <div class="field">
      <label>
        <input type="checkbox" id="rv-stitch" />
        Stitch output to single video
      </label>
    </div>

    <button class="action" id="rv-export" disabled>Export all parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#rv-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);
  const stitchCheckbox = host.querySelector<HTMLInputElement>('#rv-stitch')!;

  function refreshExportLabel(): void {
    const singleOutput = stitchCheckbox.checked || stitchCheckbox.disabled;
    exportBtn.textContent = singleOutput ? 'Export video' : 'Export all parts';
  }

  function refreshStitchAvailable(): void {
    const totalMs = details?.duration ?? 0;
    const multiPart = totalMs > 0 && (range.startMs > 0 || range.endMs < totalMs);
    const wasDisabled = stitchCheckbox.disabled;
    stitchCheckbox.disabled = !multiPart;
    if (!multiPart) stitchCheckbox.checked = true;
    else if (wasDisabled) stitchCheckbox.checked = true;
    refreshExportLabel();
  }

  stitchCheckbox.addEventListener('change', refreshExportLabel);

  const range = createTimeRangeSlider({
    label: 'Segment to reverse',
    onChange: () => refreshStitchAvailable(),
  });
  host.querySelector<HTMLDivElement>('#rv-range-host')!.replaceWith(range.element);
  refreshStitchAvailable();

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'rv',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      if (f && d) {
        // Default range covers the entire video.
        range.setDuration(d.duration);
        range.setRange(0, d.duration);
        exportBtn.disabled = false;
      } else {
        range.setDuration(0);
        exportBtn.disabled = true;
      }
      refreshStitchAvailable();
    },
  });
  host.querySelector<HTMLDivElement>('#rv-picker-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  async function exportOne(
    part: Part,
    index: number,
    total: number
  ): Promise<{ blob: Blob; fileName: string }> {
    // ============================================================
    //  This is where the magic begins
    // ============================================================
    const composer = new VideolabComposer(`Reverse sample - ${part.label}`);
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
      isReversed: part.reversed,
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

    // Snap the user's range to valid bounds; if the segment ends up
    // shorter than MIN_PART_MS, fall back to reversing the full video.
    let segStart = Math.max(0, Math.min(totalMs, range.startMs));
    let segEnd = Math.max(segStart, Math.min(totalMs, range.endMs));
    if (segEnd - segStart < MIN_PART_MS) {
      segStart = 0;
      segEnd = totalMs;
    }
    // Avoid sub-MIN_PART_MS head/tail slivers.
    if (segStart > 0 && segStart < MIN_PART_MS) segStart = 0;
    if (segEnd < totalMs && totalMs - segEnd < MIN_PART_MS) segEnd = totalMs;

    const parts = buildParts(totalMs, segStart, segEnd);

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
          'reverse-stitched',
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
