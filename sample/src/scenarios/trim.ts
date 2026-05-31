/**
 * Scenario 1 — Tip & Tail trim and export.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import { createTimeRangeSlider } from '../components/timeRangeSlider';
import { createExportEstimate } from '../components/exportEstimate';
import { downloadBlob, outputFileNameFor, runExport } from '../util';

export function renderTrimScenario(host: HTMLElement): void {
  host.innerHTML = `

    <p class="desc">
      Trims the head and tail off a single video. Adjust the start and end
      handles, then export.
    </p>

    <div id="trim-picker-host"></div>
    <div id="trim-range-host"></div>

    <button class="action" id="trim-export" disabled>Export trimmed video</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  let file: File | null = null;
  let details: VideoDetails | null = null;

  const exportBtn = host.querySelector<HTMLButtonElement>('#trim-export')!;
  const exportEstimate = createExportEstimate();
  exportEstimate.attachTo(exportBtn);

  const range = createTimeRangeSlider({
    label: 'Trim range',
  });
  host.querySelector<HTMLDivElement>('#trim-range-host')!.replaceWith(range.element);

  const picker = createVideoPicker({
    label: 'Video file',
    idPrefix: 'trim',
    onChange: ({ file: f, details: d }) => {
      file = f;
      details = d;
      exportEstimate.update(d);
      if (f && d) {
        range.setDuration(d.duration);
        exportBtn.disabled = false;
      } else {
        range.setDuration(0);
        exportBtn.disabled = true;
      }
    },
  });
  host.querySelector<HTMLDivElement>('#trim-picker-host')!.replaceWith(picker.element);
  range.bindPreview(picker);

  exportBtn.addEventListener('click', async () => {
    if (!file || !details) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Trim sample');
      const startMs = range.startMs;
      const endMs = range.endMs;
      const durationMs = endMs - startMs;
      // Add the source video to the timeline for the trimmed length.
      const guid = composer.addVideoMedia(
        file.name,
        file.size,
        0,
        durationMs,
        details,
        file,
        file.type || 'video/mp4'
      );
      // Apply the trim by cropping the source from startMs.
      composer.updateMedia(guid, {
        trimStartMs: startMs,
        durationMs,
      });

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(
        composer,
        (p) =>
          statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'trimmed');
      downloadBlob(blob, fileName);
      statusBar.setStatus(`Done. Saved ${fileName} (${(blob.size / 1024 / 1024).toFixed(2)} MB).`);
    } catch (err) {
      statusBar.setError(`Export failed: ${(err as Error).message}`);
    } finally {
      debugLog.stop();
      exportBtn.disabled = false;
    }
  });
}
