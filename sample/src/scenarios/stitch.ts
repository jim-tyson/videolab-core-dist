/**
 * Scenario 4 — Video stitching.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import { createVideoPicker } from '../components/videoPicker';
import {
  downloadBlob,
  outputFileNameFor,
  runExport,
} from '../util';

interface VideoSlot {
  file: File | null;
  details: VideoDetails | null;
}

export function renderStitchScenario(host: HTMLElement): void {
  host.innerHTML = `
    <p class="desc">
      Concatenates two videos end-to-end onto a single timeline.
    </p>

    <div id="st-host-1"></div>
    <div id="st-host-2"></div>

    <button class="action" id="st-export" disabled>Export stitched video</button>
  `;

  const statusBar = createStatusBar();
  const debugLog = createDebugLog();
  host.appendChild(statusBar.element);
  host.appendChild(debugLog.element);

  const slots: [VideoSlot, VideoSlot] = [
    { file: null, details: null },
    { file: null, details: null },
  ];

  const exportBtn = host.querySelector<HTMLButtonElement>('#st-export')!;

  function refreshButton(): void {
    exportBtn.disabled = !slots.every((s) => s.file && s.details);
  }

  function wireSlot(index: 0 | 1): void {
    const labels: [string, string] = ['First video', 'Second video'];
    const picker = createVideoPicker({
      label: labels[index],
      idPrefix: `st-${index + 1}`,
      onChange: ({ file: f, details: d }) => {
        slots[index].file = f;
        slots[index].details = d;
        refreshButton();
      },
    });
    host.querySelector<HTMLDivElement>(`#st-host-${index + 1}`)!.replaceWith(picker.element);
  }
  wireSlot(0);
  wireSlot(1);

  exportBtn.addEventListener('click', async () => {
    if (!slots.every((s) => s.file && s.details)) return;
    exportBtn.disabled = true;
    debugLog.start();
    statusBar.setStatus('Building composition…');
    try {
      // ============================================================
      //  This is where the magic begins
      // ============================================================
      const composer = new VideolabComposer('Stitch sample');

      let cursor = 0;
      for (const slot of slots) {
        const file = slot.file!;
        const details = slot.details!;
        // Append this clip to the timeline starting at the cursor.
        composer.addVideoMedia(
          file.name,
          file.size,
          cursor,
          details.duration,
          details,
          file,
          file.type || 'video/mp4'
        );
        cursor += details.duration;
      }

      statusBar.setProgress(0, 'Exporting');
      const blob = await runExport(composer, (p) =>
        statusBar.setProgress(p.percentage, `Exporting segment ${p.currentSegment}/${p.totalSegments}`)
      );

      const fileName = outputFileNameFor(composer, 'stitched');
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
