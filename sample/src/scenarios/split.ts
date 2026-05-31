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
import { createExportEstimate } from '../components/exportEstimate';
import { createSlider } from '../components/slider';
import {
  downloadBlob,
  formatMs,
  outputFileNameFor,
  runExport,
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

    <button class="action" id="split-export" disabled>Export both parts</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#split-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const splitSlider = createSlider({
    label: 'Split point',
    min: 0,
    max: 0,
    step: 100,
    value: 0,
    format: formatMs,
  });
  splitSlider.setDisabled(true);
  host.querySelector<HTMLDivElement>('#split-slider-host')!.replaceWith(splitSlider.element);

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'split',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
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
    },
  });
  host.querySelector<HTMLDivElement>('#split-picker-host')!.replaceWith(picker.element);
  splitSlider.bindPreview(picker);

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

    const blob = await runExport(
      composer,
      (p) =>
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
      downloadBlob(part1.blob, part1.fileName);

      statusBar.setProgress(0, 'Exporting part2');
      const part2 = await exportPart('part2', splitMs, totalMs - splitMs, 2, 2);
      downloadBlob(part2.blob, part2.fileName);

      statusBar.setStatus(
        `Done. Saved ${part1.fileName} (${(part1.blob.size / 1024 / 1024).toFixed(2)} MB) and ${part2.fileName} (${(part2.blob.size / 1024 / 1024).toFixed(2)} MB).`
      );
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
