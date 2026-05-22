/**
 * Scenario - Split video.
 *
 * Loads a single video and lets the user choose a split point using a
 * single-handle slider (defaults to 50% of the video length). Exporting
 * runs two separate exports back-to-back and downloads each part:
 * `part1` covers [0, splitMs) and `part2` covers [splitMs, duration).
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createSlider } from '../components/slider';
import {
  downloadBlob,
  formatMs,
  outputFileNameFor,
  runExport,
  stitchExportedBlobs,
} from '../util';

/** Minimum length (ms) for either split part to stay valid. */
const MIN_PART_MS = 100;

export function renderSplitScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Splits a single video into two parts at the chosen point. The
      slider defaults to 50% of the video. Exporting downloads two
      files: <code>part1</code> covers the head, <code>part2</code>
      covers the tail.
    </p>

    <div id="split-picker-host"></div>
    <div id="split-slider-host"></div>

    <div class="field">
      <label>
        <input type="checkbox" id="split-stitch" />
        Stitch output into a single file
      </label>
    </div>

    <button class="action" id="split-export" disabled>Export both parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#split-export')!;
  const stitchCheckbox = host.querySelector<HTMLInputElement>('#split-stitch')!;

  function refreshStitchAvailable(): void {
    // Only useful when there will be more than one part. The split
    // produces a single part when the handle is at an endpoint.
    const totalMs = details?.duration ?? 0;
    const v = splitSlider.value;
    const multiPart = totalMs > 0 && v > 0 && v < totalMs;
    stitchCheckbox.disabled = !multiPart;
    if (!multiPart) stitchCheckbox.checked = false;
  }

  const splitSlider = createSlider({
    label: 'Split point',
    min: 0,
    max: 0,
    step: 100,
    value: 0,
    format: formatMs,
    onChange: () => refreshStitchAvailable(),
  });
  splitSlider.setDisabled(true);
  host.querySelector<HTMLDivElement>('#split-slider-host')!.replaceWith(splitSlider.element);
  refreshStitchAvailable();

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'split',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      if (f && d) {
        splitSlider.setRange(0, d.duration, 100);
        splitSlider.setValue(Math.floor(d.duration / 2));
        splitSlider.setDisabled(false);
        exportBtn.disabled = false;
      } else {
        splitSlider.setRange(0, 0, 100);
        splitSlider.setValue(0);
        splitSlider.setDisabled(true);
        exportBtn.disabled = true;
      }
      refreshStitchAvailable();
    },
  });
  host.querySelector<HTMLDivElement>('#split-picker-host')!.replaceWith(picker.element);

  async function exportPart(
    partLabel: string,
    trimStartMs: number,
    durationMs: number,
    partIndex: number,
    totalParts: number
  ): Promise<{ blob: Blob; fileName: string }> {
    // ============================================================
    //  This is where the magic begins
    // ============================================================
    const composer = new VideolabComposer(`Split sample - ${partLabel}`);
    const guid = composer.addVideoMedia(
      file!.name,
      file!.size,
      0,
      durationMs,
      details!,
      file!,
      file!.type || 'video/mp4'
    );
    // Crop the source so this segment starts at trimStartMs.
    composer.updateMedia(guid, {
      trimStartMs,
      durationMs,
    });

    const blob = await runExport(composer, (p) =>
      statusBar.setProgress(
        p.percentage,
        `Exporting ${partLabel} (${partIndex}/${totalParts}) - segment ${p.currentSegment}/${p.totalSegments}`
      )
    );
    const fileName = outputFileNameFor(composer, partLabel);
    return { blob, fileName };
  }

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    const totalMs = details.duration;
    const splitMs = Math.max(
      MIN_PART_MS,
      Math.min(totalMs - MIN_PART_MS, splitSlider.value)
    );

    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      statusBar.setProgress(0, 'Exporting part1');
      const part1 = await exportPart('part1', 0, splitMs, 1, 2);

      statusBar.setProgress(0, 'Exporting part2');
      const part2 = await exportPart('part2', splitMs, totalMs - splitMs, 2, 2);

      const results = [part1, part2];

      if (stitchCheckbox.checked) {
        statusBar.setProgress(0, 'Stitching parts');
        const stitched = await stitchExportedBlobs(
          results,
          'split-stitched',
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
        statusBar.setStatus(
          `Done. Saved ${part1.fileName} (${(part1.blob.size / 1024 / 1024).toFixed(2)} MB) and ${part2.fileName} (${(part2.blob.size / 1024 / 1024).toFixed(2)} MB).`
        );
      }
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
