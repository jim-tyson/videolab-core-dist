/**
 * Scenario 4 — Video stitching.
 */

import { VideolabComposer } from '@videolab/core';
import type { VideoDetails } from '@videolab/core';
import { createDebugLog } from '../components/debugLog';
import { createStatusBar } from '../components/statusBar';
import {
  attachSourceAudio,
  downloadBlob,
  formatMs,
  loadVideoMetadata,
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

    <div class="field">
      <label for="st-video-1">First video</label>
      <input type="file" id="st-video-1" accept="video/*" />
      <div class="file-name" id="st-video-1-meta">No file loaded.</div>
    </div>

    <div class="field">
      <label for="st-video-2">Second video</label>
      <input type="file" id="st-video-2" accept="video/*" />
      <div class="file-name" id="st-video-2-meta">No file loaded.</div>
    </div>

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
    const input = host.querySelector<HTMLInputElement>(`#st-video-${index + 1}`)!;
    const meta = host.querySelector<HTMLDivElement>(`#st-video-${index + 1}-meta`)!;
    input.addEventListener('change', async () => {
      const picked = input.files?.[0];
      if (!picked) return;
      slots[index].file = picked;
      meta.textContent = `Loading ${picked.name}…`;
      try {
        slots[index].details = await loadVideoMetadata(picked);
        const d = slots[index].details!;
        meta.textContent = `${picked.name} — ${d.videoWidth}×${d.videoHeight}, ${formatMs(d.duration)}`;
      } catch (err) {
        meta.textContent = `Failed to read video: ${(err as Error).message}`;
        slots[index].file = null;
        slots[index].details = null;
      }
      refreshButton();
    });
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
        const guid = composer.addVideoMedia(
          file.name,
          file.size,
          cursor,
          details.duration,
          details,
          file,
          file.type || 'video/mp4'
        );
        statusBar.setStatus(`Extracting audio from ${file.name}…`);
        await attachSourceAudio(composer, guid, file, {
          startTimeOnTimelineMs: cursor,
          trimStartMs: 0,
          durationMs: details.duration,
        });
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
