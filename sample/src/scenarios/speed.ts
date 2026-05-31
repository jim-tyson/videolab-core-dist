/**
 * Scenario - Speed change on a selected segment.
 *
 * Loads a single video, lets the user pick a speed multiplier and a
 * source-time range. If the range covers the full video, exports a
 * single sped-up file. Otherwise the source is conceptually split
 * into up to three parts (head at 1x, selected segment at the chosen
 * speed, tail at 1x); each part is exported separately and downloaded.
 *
 * Note: on the timeline, `durationMs` is already speed-adjusted, so a
 * 10s source at 2x has `durationMs = 5000` while `trimStartMs` and the
 * source byte range still refer to the original media.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createExportEstimate } from '../components/exportEstimate';
import { createSlider } from '../components/slider';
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
  speed: number;
}

function buildParts(
  totalMs: number,
  segStartMs: number,
  segEndMs: number,
  speed: number
): Part[] {
  const parts: Part[] = [];
  if (segStartMs > 0) {
    parts.push({
      label: 'part1-head',
      sourceStartMs: 0,
      sourceEndMs: segStartMs,
      speed: 1,
    });
  }
  parts.push({
    label: parts.length === 0 ? 'part1-speed' : `part${parts.length + 1}-speed`,
    sourceStartMs: segStartMs,
    sourceEndMs: segEndMs,
    speed,
  });
  if (segEndMs < totalMs) {
    parts.push({
      label: `part${parts.length + 1}-tail`,
      sourceStartMs: segEndMs,
      sourceEndMs: totalMs,
      speed: 1,
    });
  }
  return parts;
}

export function renderSpeedScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Applies a speed change to a chosen section of a video. The
      range slider selects the source-time window to retime; the
      remaining head and tail (if any) are exported at 1.0x. Each
      part downloads as a separate file, or enable "Stitch output"
      to concatenate them into a single file. With the range at the
      full duration, you get a single sped-up export.
    </p>

    <div id="sp-picker-host"></div>
    <div id="sp-speed-host"></div>
    <div id="sp-range-host"></div>

    <div class="field">
      <label>
        <input type="checkbox" id="sp-stitch" />
        Stitch output to single video
      </label>
    </div>

    <button class="action" id="sp-export" disabled>Export all parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#sp-export')!;
  const stitchCheckbox = host.querySelector<HTMLInputElement>('#sp-stitch')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  function refreshExportLabel(): void {
    const singleOutput = stitchCheckbox.checked || stitchCheckbox.disabled;
    exportBtn.textContent = singleOutput ? 'Export video' : 'Export all parts';
  }

  function refreshStitchAvailable(): void {
    // Only useful when there will be more than one part. With the
    // range at the full duration, the export is a single sped-up file.
    const totalMs = details?.duration ?? 0;
    const multiPart = totalMs > 0 && (range.startMs > 0 || range.endMs < totalMs);
    const wasDisabled = stitchCheckbox.disabled;
    stitchCheckbox.disabled = !multiPart;
    if (!multiPart) stitchCheckbox.checked = true;
    else if (wasDisabled) stitchCheckbox.checked = true;
    refreshExportLabel();
  }

  stitchCheckbox.addEventListener('change', refreshExportLabel);

  const speedSlider = createSlider({
    label: 'Speed',
    min: 0.25,
    max: 4,
    step: 0.05,
    value: 2,
    format: (v) => `${v.toFixed(2)}x`,
  });
  host.querySelector<HTMLDivElement>('#sp-speed-host')!.replaceWith(speedSlider.element);

  const range = createTimeRangeSlider({
    label: 'Segment to retime',
    onChange: () => refreshStitchAvailable(),
  });
  host.querySelector<HTMLDivElement>('#sp-range-host')!.replaceWith(range.element);
  refreshStitchAvailable();

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'sp',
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
  host.querySelector<HTMLDivElement>('#sp-picker-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  async function exportOne(
    part: Part,
    index: number,
    total: number
  ): Promise<{ blob: Blob; fileName: string }> {
    // ============================================================
    //  This is where the magic begins
    // ============================================================
    const composer = new VideolabComposer(`Speed sample - ${part.label}`);
    const sourceLen = part.sourceEndMs - part.sourceStartMs;
    // durationMs on the timeline is already speed-adjusted.
    const timelineDuration = Math.max(1, Math.round(sourceLen / part.speed));

    const guid = composer.addVideoMedia(
      file!.name,
      file!.size,
      0,
      timelineDuration,
      details!,
      file!,
      file!.type || 'video/mp4'
    );
    composer.updateMedia(guid, {
      trimStartMs: part.sourceStartMs,
      durationMs: timelineDuration,
      speed: part.speed,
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
    const speed = speedSlider.value;

    // Snap the user's range to valid bounds; if the segment ends up
    // shorter than MIN_PART_MS, fall back to retiming the full video.
    let segStart = Math.max(0, Math.min(totalMs, range.startMs));
    let segEnd = Math.max(segStart, Math.min(totalMs, range.endMs));
    if (segEnd - segStart < MIN_PART_MS) {
      segStart = 0;
      segEnd = totalMs;
    }
    // Avoid sub-MIN_PART_MS head/tail slivers.
    if (segStart > 0 && segStart < MIN_PART_MS) segStart = 0;
    if (segEnd < totalMs && totalMs - segEnd < MIN_PART_MS) segEnd = totalMs;

    const parts = buildParts(totalMs, segStart, segEnd, speed);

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
          'speed-stitched',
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
